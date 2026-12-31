using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;

[assembly: AssemblyTitle("ElfenOffice")]
[assembly: AssemblyDescription("The enchanted office")]
[assembly: AssemblyProduct("ElfenOffice")]
[assembly: AssemblyVersion("2.0.0.0")]

namespace ElfenOffice
{
    static class Program
    {
        [STAThread]
        static int Main(string[] args)
        {
            bool test = Array.IndexOf(args, "--test") >= 0;
            bool hide = Array.IndexOf(args, "--hidden") >= 0;
            bool exit = Array.IndexOf(args, "--quit") >= 0;
            string key = @"Local\ElfenOffice.C6D2B06B" + (test ? ".Test" : "");
            // Optional project hooks only signal an existing game. No stdin, transcript
            // or clipboard contents are inspected, passed to the webview or written.
            foreach (string flag in new[] {"--work", "--free"})
            {
                if (Array.IndexOf(args, flag) < 0) continue;
                EventWaitHandle signal;
                if (EventWaitHandle.TryOpenExisting(key + flag, out signal))
                    using (signal) signal.Set();
                return 0;
            }
            bool first;
            // Named events carry no parameters. A second launch can only raise
            // the window or request a clean exit in the same Windows session.
            using (var show = new EventWaitHandle(false, EventResetMode.AutoReset, key + ".Show"))
            using (var stop = new EventWaitHandle(false, EventResetMode.AutoReset, key + ".Quit"))
            using (var work = new EventWaitHandle(false, EventResetMode.AutoReset, key + "--work"))
            using (var free = new EventWaitHandle(false, EventResetMode.AutoReset, key + "--free"))
            using (var single = new Mutex(true, key, out first))
            {
                if (!first)
                {
                    if (exit) stop.Set();
                    else if (!hide) show.Set();
                    return 0;
                }
                if (exit) return 0;
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                using (var form = new GameWindow(test))
                using (var context = new ApplicationContext())
                {
                    form.FormClosed += delegate { context.ExitThread(); };
                    form.Start(hide);
                    var openWait = Watch(show, form, form.Restore);
                    var stopWait = Watch(stop, form, form.Quit);
                    var workWait = Watch(work, form, delegate { form.Turn(true); });
                    var freeWait = Watch(free, form, delegate { form.Turn(false); });
                    try { Application.Run(context); }
                    finally
                    {
                        openWait.Unregister(null);
                        stopWait.Unregister(null);
                        workWait.Unregister(null);
                        freeWait.Unregister(null);
                    }
                    return form.ExitCode;
                }
            }
        }

        static RegisteredWaitHandle Watch(WaitHandle signal, Control target, Action action)
        {
            return ThreadPool.RegisterWaitForSingleObject(signal, delegate
            {
                try { target.BeginInvoke(action); }
                catch (InvalidOperationException) { /* Window already closed. */ }
            }, null, Timeout.Infinite, false);
        }
    }

    sealed class GameWindow : Form
    {
        const string Host = "elfenoffice.local";
        const string Page = "https://" + Host + "/ElfenOffice.html";
        const string RunKey = @"Software\Microsoft\Windows\CurrentVersion\Run";
        const string RunName = "ElfenOffice";
        readonly string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "ElfenOffice");
        readonly string profile;
        readonly string log;
        readonly bool test;
        readonly WebView2 view = new WebView2();
        readonly NotifyIcon tray = new NotifyIcon();
        readonly ContextMenuStrip menu = new ContextMenuStrip();
        readonly System.Windows.Forms.Timer pulse = new System.Windows.Forms.Timer { Interval = 5000 };
        readonly System.Windows.Forms.Timer activity = new System.Windows.Forms.Timer { Interval = 1200 };
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
        [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LastInputInfo info);
        [StructLayout(LayoutKind.Sequential)] struct LastInputInfo { public uint size, tick; }
        bool syncEnabled, turnSignals, inTurn, working;
        DateTime deadline, lastFocus = DateTime.MinValue;
        uint lastPid;
        bool codexWindow;
        public void Turn(bool start)
        {
            turnSignals = true;
            inTurn = start;
            deadline = DateTime.UtcNow.AddMinutes(60);
            CheckWork(true);
        }
        bool ActiveCodex()
        {
            uint pid;
            GetWindowThreadProcessId(GetForegroundWindow(),out pid);
            if (pid != lastPid)
            {
                codexWindow = false;
                lastPid = pid;
                try {
                    using (var app = Process.GetProcessById((int)pid))
                        codexWindow = String.Equals(app.ProcessName, "Codex", StringComparison.OrdinalIgnoreCase);
                } catch (ArgumentException) {} catch (System.ComponentModel.Win32Exception) {} catch (InvalidOperationException) {}
            }
            var info = new LastInputInfo { size = 8 };
            return codexWindow && GetLastInputInfo(ref info) && unchecked((uint)Environment.TickCount-info.tick)<90000;
        }
        void CheckWork(bool force)
        {
            if (!syncEnabled || !ready || quitting) return;
            var now = DateTime.UtcNow;
            if (inTurn && now >= deadline) inTurn = false;
            if (!turnSignals && ActiveCodex()) lastFocus = now;
            bool next = turnSignals ? inTurn : (now - lastFocus).TotalSeconds < 6;
            if (working == next && !force) return;
            working = next;
            Send((turnSignals ? "turn:" : "window:") + (working ? "yes" : "no"));
        }
        CoreWebView2 browser;
        bool hidden, quitting, ready;
        FormWindowState previousState = FormWindowState.Normal;
        public int ExitCode { get; private set; }

        string Letter { get { return Path.Combine(folder, "commands-chiara.json"); } }
        string Startup { get { return "\"" + Application.ExecutablePath + "\" --hidden"; } }

        public GameWindow(bool testMode)
        {
            test = testMode;
            profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "ElfenOffice", test ? "TestProfile" : "Profile");
            log = Path.Combine(Path.GetDirectoryName(profile), "test.log");
            Log("start");
            Text = test ? "ElfenOffice (test)" : "ElfenOffice";
            Icon = new Icon(typeof(GameWindow).Assembly.GetManifestResourceStream("ElfenOffice.ico"));
            AutoScaleMode = AutoScaleMode.None;
            BackColor = Color.FromArgb(215, 236, 204);
            StartPosition = FormStartPosition.Manual;
            var area = Screen.FromPoint(Cursor.Position).WorkingArea;
            MinimumSize = new Size(Math.Min(540, area.Width), Math.Min(410, area.Height));
            ClientSize = new Size(1280, 800);
            Size = new Size(Math.Min(Width, area.Width), Math.Min(Height, area.Height));
            Location = new Point(area.Left + (area.Width - Width) / 2, area.Top + (area.Height - Height) / 2);

            view.Dock = DockStyle.Fill;
            view.DefaultBackgroundColor = BackColor;
            Controls.Add(view);
            menu.Items.Add("Open ElfenOffice", null, delegate { Restore(); });
            var startup = new ToolStripMenuItem("Start with Windows");
            startup.Enabled = !test;
            startup.Click += delegate { ToggleStartup(); };
            menu.Items.Add(startup);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("Quit", null, delegate { Quit(); });
            menu.Opening += delegate { startup.Checked = !test && StartsWithWindows(); };
            tray.Icon = Icon;
            tray.Text = Text;
            tray.ContextMenuStrip = menu;
            tray.MouseDoubleClick += delegate(object sender, MouseEventArgs e)
            {
                if (e.Button == MouseButtons.Left) Restore();
            };
            pulse.Tick += delegate { if (Background) Send("pulse"); };
            activity.Tick += delegate { CheckWork(false); };
            Resize += delegate
            {
                if (WindowState != FormWindowState.Minimized && !hidden) previousState = WindowState;
                if (ready && !quitting && Background != pulse.Enabled) SyncVisibility();
            };
            FormClosing += delegate(object sender, FormClosingEventArgs e)
            {
                if (!quitting && e.CloseReason == CloseReason.UserClosing)
                {
                    e.Cancel = true;
                    HideToTray();
                }
                else quitting = true;
            };
        }

        public void Start(bool startHidden)
        {
            hidden = startHidden;
            tray.Visible = true;
            if (!hidden) Show();
            // Create both HWNDs even when running entirely in the tray.
            IntPtr parentHandle = Handle;
            IntPtr childHandle = view.Handle;
            BeginInvoke(new Action(LoadGame));
        }

        async void LoadGame()
        {
            try
            {
                string directory = AppDomain.CurrentDomain.BaseDirectory;
                if (!File.Exists(Path.Combine(directory, "ElfenOffice.html")))
                    throw new FileNotFoundException("ElfenOffice.html must be next to ElfenOffice.exe.");
                var env = await CoreWebView2Environment.CreateAsync(null, profile);
                if (quitting) return;
                await view.EnsureCoreWebView2Async(env);
                if (quitting) return;
                view.AllowExternalDrop = false;
                browser = view.CoreWebView2;
                var settings = browser.Settings;
                settings.AreHostObjectsAllowed = false;
                settings.IsWebMessageEnabled = true;
                settings.IsZoomControlEnabled = false;
                settings.IsPinchZoomEnabled = false;
                settings.IsSwipeNavigationEnabled = false;
                settings.AreDefaultContextMenusEnabled = false;
                settings.AreBrowserAcceleratorKeysEnabled = false;
                settings.AreDevToolsEnabled = false;
                settings.IsStatusBarEnabled = false;
                browser.SetVirtualHostNameToFolderMapping(Host, directory, CoreWebView2HostResourceAccessKind.Deny);
                browser.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e)
                {
                    if (e.Uri == Page) { ready = false; return; }
                    e.Cancel = true;
                    if (e.IsUserInitiated && !e.IsRedirected) OpenChat(e.Uri);
                };
                browser.FrameNavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) { e.Cancel = true; };
                browser.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e)
                {
                    e.Handled = true;
                    if (e.IsUserInitiated) OpenChat(e.Uri);
                };
                browser.LaunchingExternalUriScheme += delegate(object s, CoreWebView2LaunchingExternalUriSchemeEventArgs e) { e.Cancel = true; };
                browser.PermissionRequested += delegate(object s, CoreWebView2PermissionRequestedEventArgs e)
                {
                    e.State = CoreWebView2PermissionState.Deny;
                };
                browser.DownloadStarting += delegate(object s, CoreWebView2DownloadStartingEventArgs e)
                {
                    e.Cancel = true;
                };
                browser.ProcessFailed += delegate(object s, CoreWebView2ProcessFailedEventArgs e)
                {
                    Log("error " + e.ProcessFailedKind);
                };
                browser.WebMessageReceived += Receive;
                browser.NavigationCompleted += delegate(object s, CoreWebView2NavigationCompletedEventArgs e)
                {
                    if (quitting || e.WebErrorStatus == CoreWebView2WebErrorStatus.OperationCanceled) return;
                    if (!e.IsSuccess) { Fail("Could not load the game. " + e.WebErrorStatus); return; }
                    ready = browser.Source == Page;
                    Log("navigation " + (ready ? "ok" : "error"));
                    SyncVisibility();
                    CheckWork(true);
                };
                browser.Navigate(Page);
            }
            catch (Exception ex) { if (!quitting) Fail(ex.Message); }
        }

        void OpenChat(string url)
        {
            Uri uri;
            if (!ready || hidden || browser.Source != Page || !Uri.TryCreate(url, UriKind.Absolute, out uri)) return;
            if (uri.Scheme != Uri.UriSchemeHttps || uri.Host != "chatgpt.com" || !uri.IsDefaultPort || uri.UserInfo.Length != 0) return;
            OpenWithShell(uri.AbsoluteUri);
        }

        void OpenWithShell(string path)
        {
            try { Process.Start(new ProcessStartInfo(path) { UseShellExecute = true }); }
            catch (Exception) { Notify("Could not open the destination in Windows."); }
        }

        void Receive(object sender, CoreWebView2WebMessageReceivedEventArgs e)
        {
            if (quitting || e.Source != Page || browser.Source != Page) return;
            string request;
            try { request = e.TryGetWebMessageAsString(); }
            catch (ArgumentException) { return; }
            switch (request)
            {
                case "sync-on":
                case "sync-off":
                    activity.Enabled = syncEnabled = request == "sync-on";
                    if (!syncEnabled) { working=false; lastFocus=DateTime.MinValue; }
                    else CheckWork(true);
                    break;
                case "lang-pt":
                case "lang-en":
                    bool en = request == "lang-en";
                    menu.Items[0].Text = en ? "Open ElfenOffice" : "Abrir ElfenOffice";
                    menu.Items[1].Text = en ? "Start with Windows" : "Iniciar com o Windows";
                    menu.Items[3].Text = en ? "Quit" : "Sair";
                    Log(request);
                    break;
                case "hide": WindowState = FormWindowState.Minimized; break;
                case "show": Restore(); break;
                case "quit": BeginInvoke(new Action(Quit)); break;
                case "ready":
                    Log(request);
                    if (test && Array.IndexOf(Environment.GetCommandLineArgs(), "--verify") >= 0) CheckMinimize();
                    break;
                case "alive": Log(request); break;
                case "filepath": Reply("filepath:" + Letter); break;
                case "read-letter": ReadLetter(Letter,"letter:"); break;
                case "read-muse": ReadLetter(Path.Combine(folder,"commands-muse.json"),"muse:"); break;
                case "read-grok": ReadLetter(Path.Combine(folder,"commands-grok.json"),"grok:"); break;
                case "read-claude": ReadLetter(Path.Combine(folder,"commands-claude.json"),"claude:"); break;
                case "folder":
                    try { Directory.CreateDirectory(folder); OpenWithShell(folder); }
                    catch (Exception) { Notify("Could not open the letters folder."); }
                    break;
            }
        }

        // Runs only in the separate test profile and verifies game time,
        // taskbar visibility and tray state across real form transitions.
        async void CheckMinimize()
        {
            try {
                await System.Threading.Tasks.Task.Delay(600);
                await browser.ExecuteScriptAsync("document.querySelector('[data-do=speed][data-value=\"1\"]').click()");
                string clock = "JSON.parse(localStorage.getItem('elfenoffice.v1')).state.minutes";
                var start = await browser.ExecuteScriptAsync(clock);
                WindowState = FormWindowState.Minimized;
                if (hidden) { hidden = false; Show(); SyncVisibility(); }
                await System.Threading.Tasks.Task.Delay(6300);
                var min = await browser.ExecuteScriptAsync(clock);
                Log("minimized " + Visible + " " + WindowState + " " + start + " -> " + min);
                if (start==min || !Visible || WindowState!=FormWindowState.Minimized) ExitCode=2;
                WindowState = FormWindowState.Normal;
                await System.Threading.Tasks.Task.Delay(500);
                Close();
                await System.Threading.Tasks.Task.Delay(6300);
                var trayTime = await browser.ExecuteScriptAsync(clock);
                Log("tray " + hidden + " " + min + " -> " + trayTime);
                if (!hidden || min==trayTime) ExitCode=3;
                Restore();
                await System.Threading.Tasks.Task.Delay(450);
                Log("restored " + Visible + " " + WindowState);
                if (!Visible || Background) ExitCode=4;
            } catch (Exception ex) { Log(ex.Message); ExitCode=5; }
            if (!quitting) Quit();
        }

        void ReadLetter(string path, string prefix)
        {
            // Read bounded UTF-8 data only. No paths, commands or code come
            // from the document or the file. Never update the sender's file.
            try
            {
                if (!File.Exists(path)) return;
                var bytes = new byte[4096];
                int count = 0, n;
                using (var f = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                {
                    if (f.Length >= bytes.Length) return;
                    while (count < bytes.Length && (n = f.Read(bytes, count, bytes.Length - count)) != 0) count += n;
                }
                if (count >= bytes.Length) return;
                var text = new UTF8Encoding(false, true).GetString(bytes, 0, count);
                Reply(prefix + text.TrimStart('\uFEFF'));
            }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
            catch (DecoderFallbackException) { }
        }

        void Reply(string message)
        {
            if (!quitting && browser != null && browser.Source == Page) browser.PostWebMessageAsString(message);
        }

        void Send(string message)
        {
            if (ready) { Log(message); Reply(message); }
        }

        void Log(string message)
        {
            if (!test) return;
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(log));
                File.AppendAllText(log, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + " " + message + Environment.NewLine, Encoding.UTF8);
            }
            catch (IOException) { }
            catch (UnauthorizedAccessException) { }
        }

        bool Background { get { return hidden || WindowState == FormWindowState.Minimized; } }

        void SyncVisibility()
        {
            Send(Background ? "hide" : "show");
            pulse.Enabled = Background && ready && !quitting;
        }

        void HideToTray()
        {
            if (hidden || quitting) return;
            hidden = true;
            Hide();
            SyncVisibility();
        }

        public void Restore()
        {
            if (quitting) return;
            bool changed = Background;
            hidden = false;
            if (WindowState == FormWindowState.Minimized) WindowState = previousState;
            Show();
            BringToFront();
            Activate();
            view.Focus();
            if (changed) SyncVisibility();
        }

        public void Quit()
        {
            if (quitting) return;
            quitting = true;
            Log("quit");
            Close();
        }

        bool StartsWithWindows()
        {
            try
            {
                using (var key = Registry.CurrentUser.OpenSubKey(RunKey))
                    return key != null && String.Equals(key.GetValue(RunName) as string, Startup, StringComparison.OrdinalIgnoreCase);
            }
            catch (Exception) { return false; }
        }

        void ToggleStartup()
        {
            if (test) return;
            try
            {
                bool remove = StartsWithWindows();
                using (var key = Registry.CurrentUser.CreateSubKey(RunKey))
                {
                    if (remove) key.DeleteValue(RunName, false);
                    else key.SetValue(RunName, Startup, RegistryValueKind.String);
                }
            }
            catch (Exception) { Notify("Could not change Windows startup settings."); }
        }

        void Notify(string text) { tray.ShowBalloonTip(5500, Text, text, ToolTipIcon.Warning); }

        void Fail(string reason)
        {
            ExitCode = 1;
            Log("error " + reason);
            if (!hidden && !test) MessageBox.Show(this, reason, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            BeginInvoke(new Action(Quit));
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                pulse.Dispose();
                activity.Dispose();
                tray.Visible = false;
                tray.Dispose();
                menu.Dispose();
            }
            base.Dispose(disposing);
        }
    }
}
