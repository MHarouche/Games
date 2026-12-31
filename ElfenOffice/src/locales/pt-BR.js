export const commands = {
  abracar: 'hug',
  namorar: 'date',
  discutir: 'argue',
  vida: 'life',
  colherjuntos: 'gather',
  brincar: 'spar',
  demonstrar: 'perform',
  piruetas: 'twirl',
  girar: 'spin',
  sentar: 'sit',
  trabalhar: 'work',
  cha: 'tea',
  ler: 'read',
  regar: 'water',
  dancar: 'dance',
  descansar: 'rest',
  acenar: 'wave',
  conversar: 'talk',
  passear: 'go',
  livre: 'idle',
}
Object.assign(commands, {
  colher: 'harvest',
  piquenique: 'picnic',
  peixes: 'fish',
  magia: 'magic',
  desejo: 'wish',
  escritorio: 'office',
  bosque: 'woods',
})
commands.frutos = 'fruit'
export function instructionsPT({
  p,
  game,
  timeText,
  state,
  a,
  outdoors,
  kinds,
  allowed,
  id,
  file,
  path,
}) {
  return (
    `${p.name}, você é ${p.species === 'fairy' ? 'uma fada' : 'um ' + kinds[p.species].toLowerCase()} no jogo 3D ElfenOffice. Dia ${game.day()}, ${timeText(state.minutes)}. Está ${a && outdoors(a) ? 'no bosque' : 'no escritório'}, com ${Math.round(a?.energy ?? 83)}% de energia. Escolha de 1 a 8 ações gentis. Use apenas estas palavras: ${allowed.join(', ')}. Use um id novo a cada carta. Exemplo: {"id":"${id}","acoes":["acenar","passear","cha","bosque","frutos"]}. ` +
    (file
      ? `Se tiver acesso a arquivos no meu PC, grave só o JSON em ${path} (UTF-8), substituindo sua carta anterior. Caso contrário, responda só com o JSON para eu colar no jogo.`
      : 'Responda somente com o JSON para eu colar em Cartas.')
  )
}

export const letterActions = (data) => data.acoes || data.actions || [data.acao || data.action]
const strings = {
  'arrived in ElfenOffice.': 'chegou ao ElfenOffice.',
  'Three blue shards give you a shield.': 'Três cristais azuis dão um escudo.',
  'Hover for range. Upgrade for knockback and splash damage.':
    'Passe o mouse para ver o alcance. Melhorias empurram inimigos e causam dano em área.',
  'Letters add time. Two letters heal you.':
    'As cartas dão tempo extra. Duas cartas recuperam um coração.',
  'Guard heavy blows to recover 1 HP.': 'Defenda golpes fortes para recuperar 1 HP.',
  Shield: 'Escudo',
  'Tap to start': 'Clique para começar',
  Fairy: 'Fada',
  Elf: 'Elfo',
  Sprite: 'Duende',
  Vampire: 'Vampiro',
  Work: 'Trabalhar',
  Working: 'Trabalhando',
  'jotted down an idea.': 'colocou uma ideia no papel.',
  'Have tea': 'Tomar chá',
  'Having tea': 'Tomando chá',
  'took a break for chamomile tea.': 'fez uma pausa para um chá de camomila.',
  'Read a book': 'Ler um livro',
  Reading: 'Lendo',
  'discovered a story about dragons.': 'descobriu uma história de dragões.',
  'Water flowers': 'Regar flores',
  'Watering flowers': 'Regando',
  'watered the flowers on the deck.': 'regou as flores da varanda.',
  Dance: 'Dançar',
  Dancing: 'Dançando',
  'invented a dance move.': 'inventou um passinho novo.',
  Rest: 'Descansar',
  Resting: 'Descansando',
  'listened to the forest birds.': 'ouviu os passarinhos do bosque.',
  Wave: 'Acenar',
  Waving: 'Acenando',
  'waved hello!': 'mandou um oi!',
  Chat: 'Conversar',
  Chatting: 'Conversando',
  'Take a stroll': 'Passear',
  Strolling: 'Passeando',
  'went for a stroll.': 'deu uma voltinha.',
  'Free time': 'Tempo livre',
  'At ease': 'À vontade',
  Walk: 'Caminhar',
  Walking: 'Caminhando',
  'Pick mushrooms': 'Colher cogumelos',
  'Picking mushrooms': 'Colhendo cogumelos',
  'found an enchanted mushroom.': 'encontrou um cogumelo encantado.',
  'Have a picnic': 'Fazer piquenique',
  'Having a picnic': 'No piquenique',
  'had a picnic with fruit jam.': 'fez um piquenique com geleia de frutas.',
  'Watch the fish': 'Ver os peixes',
  'By the brook': 'À beira do rio',
  'spotted a goldfish in the brook.': 'viu um peixinho dourado no riacho.',
  'Cast a spell': 'Criar magia',
  'Casting a spell': 'Criando magia',
  'lit up the fountain crystals.': 'iluminou os cristais da fonte.',
  'Make a wish': 'Fazer um desejo',
  'Making a wish': 'Fazendo um desejo',
  'tied a wish to the Wishing Tree.': 'amarrou um pedido na árvore dos desejos.',
  'Pick fruit': 'Colher frutos',
  'Picking fruit': 'Colhendo frutos',
  'picked healing fruit in the orchard.': 'colheu frutos de cura no pomar.',
  Duel: 'Duelar',
  Dueling: 'Em duelo',
  Office: 'Escritório',
  'Fairy Woods': 'Bosque das Fadas',
  'Honey Mushrooms': 'Cogumelos de mel',
  'Picnic Meadow': 'Prado do piquenique',
  'Brook Bridge': 'Ponte do riacho',
  'Crystal Fountain': 'Fonte de cristais',
  'Wishing Tree': 'Árvore dos desejos',
  'Tree of Delights': 'Árvore dos Prazeres',
  'Sun apple': 'Maçã solar',
  'Jade pear': 'Pera de jade',
  'Moon plum': 'Ameixa lunar',
  'Time to create!': 'Hora de criar!',
  'Time for tea.': 'Um chazinho cai bem.',
  'Just one more page...': 'Só mais uma página...',
  'Grow, little flowers!': 'Cresçam, florzinhas!',
  'La, la, la!': 'Lá, lá, lá!',
  'So peaceful!': 'Que sossego!',
  'Hi, good to see you!': 'Oi, que bom te ver!',
  "Let's go for a walk!": 'Vamos passear?',
  'What a lovely day!': 'Que dia bonito!',
  'Tea later?': 'Um chá depois?',
  "I'll get two cups!": 'Vou separar duas xícaras!',
  'Look at that butterfly!': 'Olha aquela borboleta!',
  "It's the color of the sky!": 'É da cor do céu!',
  'Can you help with an idea?': 'Me ajuda com uma ideia?',
  "Let's work on it together!": 'Vamos pensar juntos!',
  'I picked you a flower.': 'Trouxe uma flor pra você.',
  "That's so sweet!": 'Que carinho!',
  'I love your work!': 'Adorei o seu trabalho!',
  'Thanks for helping!': 'Obrigada pela força!',
  'Shall we read outside?': 'Que tal ler lá fora?',
  "I'll bring a blanket!": 'Levo uma manta!',
  'Paste the JSON reply, including the { and } braces.':
    'Cole a resposta em JSON, incluindo as chaves { e }.',
  'This letter needs a list of actions.': 'Esta cartinha precisa de uma lista de ações.',
  'Choose 1 to 8 actions.': 'Escolha de 1 a 8 ações.',
  'One of these actions is not available in the game.': 'Uma das ações não faz parte do jogo.',
  'Add a friend to chat with first.': 'Adicione mais alguém para conversar.',
  'Delicious!': 'Que delícia!',
  'Chiara arrived in ElfenOffice.': 'Chiara chegou ao ElfenOffice.',
  ' received a letter with ': ' recebeu uma cartinha com ',
  ' action.': ' ação.',
  ' actions.': ' ações.',
  'One of each color!': 'Uma de cada cor!',
  'Smells like honey!': 'Cheirinho de mel!',
  'I brought strawberries!': 'Trouxe morangos!',
  'Look, a goldfish!': 'Ali, um douradinho!',
  'Shine, little star!': 'Brilha, estrelinha!',
  "I'll keep it a secret!": 'Vou guardar em segredo!',
  ' and ': ' e ',
  ' grew closer.': ' ficaram mais próximos.',
  'A new day dawned in ElfenOffice.': 'Um novo dia começou no ElfenOffice.',
  ' won the practice duel.': ' venceu o duelo de treino.',
  'Creative desk': 'Mesa de criação',
  'Research desk': 'Mesa de pesquisa',
  'Velvet couch': 'Sofá de veludo',
  'Reading nook': 'Cantinho de leitura',
  'Chamomile tea': 'Chá de camomila',
  'Flower garden': 'Jardim de flores',
  'Dance floor': 'Tapete de dança',
  Library: 'Biblioteca',
  Forest: 'Bosque',
  'Walk here': 'Caminhar até aqui',
  'Ruby scythe': 'Foice de rubi',
  'Blood moon': 'Lua de sangue',
  'Dawn Staff': 'Cajado da Aurora',
  'Shooting star': 'Estrela cadente',
  'Jade Bow': 'Arco de jade',
  'Moon arrow': 'Flecha lunar',
  'Sun Hammer': 'Martelo do Sol',
  Meteor: 'Meteoro',
  'Lighting the lanterns…': 'Acendendo as lanternas…',
  'Quest complete! ': 'Missão concluída! ',
  'You explored the whole forest today!': 'Você explorou todo o bosque hoje!',
  'A star for your journal! ': 'Uma estrela para o diário! ',
  'You picked an apple, a pear and a plum!': 'Você colheu uma maçã, uma pera e uma ameixa!',
  "Today's bouquet is complete!": 'Buquê do dia completo!',
  'Unable to save your progress on this device.': 'Não foi possível salvar no armazenamento local.',
  'Mute forest sounds': 'Silenciar bosque',
  'Play forest sounds': 'Ouvir o bosque',
  'The letter needs an ID.': 'A carta precisa de um id.',
  'Letter received by ': 'Carta recebida por ',
  'Healing fountain': 'Fonte de cura',
  'Ice geodes': 'Geodos de gelo',
  'Opal mine': 'Mina de opalas',
  'Ice bridge': 'Ponte glacial',
  'Lava bridge': 'Ponte de lava',
  'Wishing crystal': 'Cristal dos desejos',
  'Restore HP and SP': 'Restaurar HP e SP',
  'Gather crystals': 'Colher cristais',
  'Explore the ice': 'Explorar o gelo',
  'Watch the lava': 'Observar a lava',
  Roots: 'Imobiliza',
  'Restores HP': 'Recupera HP',
  'Area burst': 'Explosão de área',
  'Ranged hit': 'Ataque à distância',
  'Life drain': 'Rouba vida',
  'Close strike': 'Golpe próximo',
  Low: 'Baixo',
  Medium: 'Médio',
  High: 'Alto',
  Grimoire: 'Grimório',
  Physical: 'Físico',
  Magic: 'Magia',
  Dexterity: 'Destreza',
  ' · 23% double strike': ' · 23% de ataque duplo',
  ' damage': ' dano',
  'Use 1, 2 or 3 to cast. Outside a duel only the effects appear.':
    'Use 1, 2 ou 3 para conjurar. Fora do duelo só aparecem os efeitos.',
  'Wait for casting to finish or recover SP.': 'Aguarde a conjuração ou recupere SP.',
  'Win a round': 'Vença uma partida',
  'Head to the avenue': 'Sair para a avenida',
  'Cast a spell for the quest': 'Conjure uma magia',
  'Complete the three tasks together to earn 20 coins.':
    'Complete as três tarefas em equipe e ganhe 20 moedas.',
  'Quest complete · 20 coins received': 'Missão concluída · 20 moedas recebidas',
  Shop: 'Loja',
  'Visit shop': 'Visitar a loja',
  Pets: 'Mascotes',
  Looks: 'Visuais',
  Gear: 'Equipar',
  Potions: 'Poções',
  'Follows you in the magic realms': 'Acompanha você nos mapas mágicos',
  'Accessory for magical realms': 'Acessório dos mapas mágicos',
  'Damage +15%': 'Dano +15%',
  'Immediate effect for 3 min': 'Efeito imediato durante 3 min',
  'Shop · ': 'Loja de ',
  'Speed +32%': 'Velocidade +32%',
  'Damage +30%': 'Dano +30%',
  Remove: 'Retirar',
  Use: 'Usar',
  'Shared collection. Purchases are equipped immediately. Each potion replaces the previous one.':
    'A coleção é compartilhada. Comprar equipa o item. Uma poção substitui a anterior.',
  'Only the human disguise is visible here.': 'Aqui só vale o disfarce humano.',
  Easy: 'Fácil',
  Hard: 'Difícil',
  'A loss earns 2 coins. Leaving early cancels the round.':
    'Derrota vale 2 moedas. Se sair no meio, a partida é anulada.',
  Wins: 'Vitórias',
  Strike: 'Golpear',
  Guard: 'Defender',
  Spell: 'Feitiço',
  '↑ Jump': '↑ Pular',
  Start: 'Começar',
  'You won!': 'Vitória!',
  'Game over': 'Fim da partida',
  Retry: 'Repetir',
  Levels: 'Níveis',
  'ElfenOffice map': 'Mapa do ElfenOffice',
  'Switch between day and night': 'Alternar dia e noite',
  Pause: 'Pausar',
  Play: 'Jogar',
  'Fast forward 3×': 'Acelerar 3×',
  'Settings and help': 'Opções e ajuda',
  'Healing fruit': 'Frutos de cura',
  'Zoom in': 'Aproximar',
  'Zoom out': 'Afastar',
  'Reset camera': 'Centralizar a câmera',
  'Explore the woods': 'Explorar o bosque',
  Style: 'Visual',
  Letters: 'Cartas',
  Journal: 'Diário',
  'Actions for ': 'Ações de ',
  Agents: 'Agentes',
  HP: 'Vida',
  Quests: 'Missões',
  Spells: 'Magias',
  'Fly or land': 'Voar ou pousar',
  'Day ': 'Dia ',
  Land: 'Pousar',
  Fly: 'Voar',
  'Return to the office': 'Voltar ao escritório',
  Explore: 'Explorar',
  'With you · Codex': 'Com você · Codex',
  Close: 'Fechar',
  'Unavailable in Fairylimer.': 'Ação indisponível em Fairylimer.',
  'That spot is taken. Try another one.': 'Esse espaço está ocupado. Tente outro cantinho.',
  Energy: 'Energia',
  Joy: 'Alegria',
  'Human disguise active.': 'Disfarce humano ativo.',
  Fruit: 'Frutos',
  'Chat with a friend': 'Conversar com alguém',
  'Free will': 'Escolher livremente',
  'Let them decide': 'Deixar escolher livremente',
  'Invite a friend to chat': 'Chamar para conversar',
  ' chats': ' conversas',
  'Create character': 'Criar personagem',
  Species: 'Espécie',
  Hairstyle: 'Penteado',
  Buns: 'Coques',
  Waves: 'Ondas',
  Short: 'Curto',
  Braid: 'Trança',
  Accessory: 'Acessório',
  Bow: 'Laço',
  'Cat ears': 'Gatinho',
  Flowers: 'Flores',
  Glasses: 'Óculos',
  Leaf: 'Folha',
  None: 'Sem',
  Skin: 'Pele',
  Hair: 'Cabelo',
  Outfit: 'Roupa',
  'Home office': 'Escritório-casa',
  Shirt: 'Camisa',
  'Office color': 'Cor social',
  'New character': 'Novo personagem',
  Wardrobe: 'Guarda-roupa',
  Fantasy: 'Fantasia',
  'Rotate left': 'Girar à esquerda',
  'Randomize look': 'Sortear visual',
  Shuffle: 'Sortear',
  'Rotate right': 'Girar à direita',
  'Remove agent': 'Remover',
  Cancel: 'Cancelar',
  'Save look': 'Salvar visual',
  'Choose a different name for your character.': 'Escolha um nome diferente para o personagem.',
  'Walk down the steps': 'Sair pela varanda',
  'You found all the magical places!': 'Você visitou todos os lugares mágicos!',
  'Visit all six magical places to complete your journal.':
    'Explore os seis lugares mágicos para completar o diário.',
  'star collected': 'estrela guardada',
  'stars collected': 'estrelas guardadas',
  'You are in Fairylimer. Choose 1 to 8 human actions from ':
    'Você está em Fairylimer. Escolha de 1 a 8 ações humanas entre ',
  'Use a new ID for every letter. ': 'Use um id novo por carta. ',
  'Write to ': 'Grave em ',
  'If the file is unavailable, return only JSON.': 'Sem acesso ao arquivo, responda só com o JSON.',
  'Create a character named ': 'Crie um personagem chamado ',
  ' in Agents to activate her mailbox.': ' no menu Agentes para ativar sua caixa de correio.',
  'Invite Muse to the forest as an elf with a separate look and mailbox.':
    'Convide Muse para morar na floresta como elfo. Ele terá um visual próprio e uma caixa de correio separada.',
  'Elf · Jade Bow': 'Elfo · Arco de jade',
  'Invite Muse': 'Convidar Muse',
  'Send the request to ': 'Envie o pedido para ',
  ' in ': ' no ',
  'Receive letters from a local file': 'Receber por arquivo local',
  'Open folder': 'Abrir pasta',
  'Your agent needs access to this folder. Give each letter a new ID.':
    'Requer acesso do agente a esta pasta. Use um id novo por carta.',
  'Copy request': 'Copiar pedido',
  Copy: 'Copiar',
  'Or paste the reply here': 'Ou cole a resposta aqui',
  'Read letter': 'Ler carta',
  'The game cannot read chats or use AI credits on its own.':
    'O jogo não lê conversas nem usa créditos de IA por conta própria.',
  'Health regenerates over time. Eat fruit to restore health and energy now.':
    'A vida volta aos poucos. Coma um fruto para recuperar vida e energia agora.',
  Eat: 'Comer',
  'Visit the Tree of Delights': 'Ir à Árvore dos Prazeres',
  'Move with WASD or arrows. Cast with 1, 2 and 3. Dodge red circles. Basic attacks are automatic. The duel ends at 1 HP. Nobody dies.':
    'Mova com WASD ou as setas. Use 1, 2 e 3 para conjurar. Saia do círculo vermelho para desviar. O ataque básico é automático. O duelo acaba com 1 de vida, sem mortes.',
  'Choose an opponent': 'Escolha o oponente',
  'Íris · Practice': 'Íris · Treino',
  'Íris only appears in the arena. Letters and routines cannot start fights.':
    'Íris só aparece na arena. Nenhuma carta ou rotina pode iniciar um duelo.',
  Stop: 'Parar',
  'End duel': 'Encerrar',
  'One fruit': 'Fruto',
  Dodge: 'Esquivou',
  ' wins!': ' venceu!',
  Settings: 'Opções',
  'Forest sounds': 'Sons da floresta',
  'Show names above characters': 'Nomes sobre os personagens',
  'Work together in Codex': 'Trabalhar junto no Codex',
  'Project signals mark the start and end of each task.':
    'O projeto sinaliza o começo e o fim da tarefa.',
  'Chiara follows the active Codex window until you leave or are idle for 90 seconds. No chat content is read.':
    'Chiara acompanha a janela ativa do Codex. Após 90 segundos sem atividade ou ao sair da janela, ela fica livre. Não são lidas mensagens.',
  'M opens the portals. F toggles fairy flight, E goes up and Q down. Use 1, 2 and 3 for skills. The crystal fountain restores HP and SP. Pick a home office in the wardrobe.':
    'M abre os portais. F alterna o voo das fadas, E sobe e Q desce. Use 1, 2 e 3 para as habilidades. A fonte de cristais restaura HP e SP. Escolha o escritório-casa em Visual.',
  'Recenter camera': 'Centralizar câmera',
  Recenter: 'Centralizar',
  'The game autosaves. Minimize keeps the game on the taskbar. X sends it to the tray. Double-click the elf icon to return.':
    'O jogo salva automaticamente. Minimizar mantém o jogo na barra de tarefas. O X envia para a bandeja. Clique duas vezes no ícone da elfa para voltar.',
  'Your game is saved in this browser. The Windows app also runs in the system tray.':
    'O jogo salva neste navegador. A versão para Windows também funciona na bandeja do sistema.',
  Minimize: 'Minimizar',
  'Quit game': 'Sair do jogo',
  Copied: 'Copiado',
  'Fly with WASD · E up · Q down': 'WASD para voar · E sobe · Q desce',
  'All six places are taken.': 'Já há seis moradores.',
  'Muse arrived in ElfenOffice.': 'Muse chegou ao ElfenOffice.',
  Goodbye: 'Despedida',
  Enter: 'Atravessar',
  'Keep your human disguise.': 'Mantenha o disfarce humano.',
  'Could not start 3D graphics. Check graphics acceleration and WebGL 2. ':
    'Não consegui abrir a cena 3D. Verifique a aceleração gráfica e o suporte a WebGL 2. ',
  'Earn one flower per activity each day. Hover over a symbol to see the activity.':
    'Cada atividade do escritório rende uma flor por dia. Passe o mouse sobre os símbolos para ver as atividades.',
  'Recent moments': 'Momentos recentes',
  'What shall we do?': 'O que fazer agora?',
  'Up to six characters can live here. Each one can choose what to do and make friends. Chiara, Musa, Grokka and Claudine have separate mailboxes.':
    'Até seis personagens podem viver aqui. Cada um escolhe o que fazer e pode criar amizades. Chiara, Musa, Grokka e Claudine têm caixas de correio próprias.',
  'How to play': 'Como jogar',
  'Click furniture or a character to interact. Walk with the arrow keys or W, A, S and D. When you stop, the character resumes their own routine.':
    'Clique em um móvel ou num personagem para interagir. Use as setas ou W, A, S e D para andar. Ao parar, a rotina livre recomeça.',
  'Drag to rotate the scene. Scroll to zoom. Click the sun to change the time or the ElfenOffice logo to choose a destination.':
    'Arraste a cena para girar. Use a roda do mouse para aproximar. Clique no sol para mudar a hora e na marca ElfenOffice para escolher um destino.',
  'Language / Idioma': 'Idioma / Language',
  'Today’s stars': 'Estrelas de hoje',
  'Forest discoveries': 'Descobertas no bosque',
  'Daily bouquet': 'Buquê do dia',
  'is here. Click a destination to walk there.': 'está aqui. Clique num destino para caminhar até lá.',
  Name: 'Nome',
  'Remove ': 'Retirar ',
  ' from ElfenOffice? Your journal will keep the memories.':
    ' do ElfenOffice? O histórico fica no diário.',
  'Open Chiara ': 'Abrir Chiara ',
  'Dárdalo Office': 'Escritório de Dárdalo',
  'Forest biome': 'Floresta',
  'Grove guardians': 'Guardiões do bosque',
  'Melina’s picnic': 'O piquenique da Melina',
  'Shinoa Snow Valley Office': 'Escritório do Vale Nevado de Shinoa',
  'Snow valley': 'Vale nevado',
  'Polar ascent': 'Escalada polar',
  'Lights under the ice': 'Luzes sob o gelo',
  'Krypta Infernal Office': 'Escritório Infernal de Krypta',
  Caldera: 'Caldeira',
  'Ruby bastion': 'Bastião de rubi',
  'Ember forge': 'A forja da Brasa',
  'Fairylimer Office': 'Escritório Fairylimer',
  'São Paulo shuffle': 'Travessia paulista',
  'First day on the job': 'Primeiro dia na firma',
  'Petal light': 'Luz de pétalas',
  'Lily veil': 'Véu de lírios',
  'Star shower': 'Chuva de estrelas',
  'Jade roots': 'Raízes de jade',
  'Wild eclipse': 'Eclipse silvestre',
  'Seismic blow': 'Golpe sísmico',
  'Amber rune': 'Runa de âmbar',
  'Golden meteor': 'Meteoro dourado',
  'Ruby kiss': 'Beijo rubi',
  'Briar night': 'Noite espinhosa',
  'Astral crown': 'Coroa astral',
  'Pearl halo': 'Halo de pérolas',
  'Zenith wand': 'Cajado do zênite',
  'Tide bow': 'Arco das marés',
  'Quartz mallet': 'Malho de quartzo',
  'Eclipse scythe': 'Foice do eclipse',
  'Haste potion': 'Poção de agilidade',
  'Power potion': 'Poção de poder',
  Squirrel: 'Esquilo',
  Ferret: 'Furão',
  Penguin: 'Pinguim',
  'Hyacinth macaw': 'Arara-azul',
  'Defeat monsters with a d20. Guard against large incoming hits. Casting costs one star and heals 5 HP.':
    'Derrote os monstrinhos com um d20. Defenda quando o golpe anunciado for alto. O feitiço gasta uma estrela e cura 5 HP.',
  'Climb the mountain. Change lanes or jump over rocks. Three crashes end the climb.':
    'Suba a montanha desviando das rochas. Mude de pista ou pule. Três colisões encerram a subida.',
  'Click pads to build and upgrade towers. Each tier costs 3 rubies. Stop three invaders from reaching the core.':
    'Clique nos pedestais para criar e melhorar torres. Cada nível custa 3 rubis. Proteja o núcleo de três invasões.',
  'Cross the avenue before time runs out. Wait for a gap in traffic.':
    'Atravesse a avenida antes de o tempo acabar. Espere uma brecha entre os carros.',
  Hit: 'Golpe',
  'Jump ↑': 'Pular ↑',
}
export const pt = (key) => strings[key] ?? key

// Text stays separate from the simulation, so switching languages keeps the same save.
export const en = new Map(
  `venceu o duelo de treino.|won the practice duel.
Duelar|Duel
Vida|HP
Frutos de cura|Healing fruit
Árvore dos Prazeres|Tree of Delights
Colher frutos|Pick fruit
Colhendo frutos|Picking fruit
Uma de cada cor!|One of each color!
Que delícia!|Delicious!
Duelo|Duel
Em duelo|Dueling
Escritório|Office
Bosque|Forest
Bosque das Fadas|Fairy Woods
Cogumelos de mel|Honey Mushrooms
Prado do piquenique|Picnic Meadow
Ponte do riacho|Brook Bridge
Fonte de cristais|Crystal Fountain
Árvore dos desejos|Wishing Tree
Mapa do ElfenOffice|ElfenOffice map
Trabalhar e cuidar das flores|Work and tend the flowers
Sair pela varanda|Walk down the steps
Você visitou todos os lugares mágicos!|You found all the magical places!
Explore os seis lugares mágicos para completar o diário.|Visit all six magical places to complete your journal.
Estrelas de hoje|Today's stars
Descobertas no bosque|Forest discoveries
Buquê do dia|Today's bouquet
estrela guardada|star collected
estrelas guardadas|stars collected
Cada atividade do escritório rende uma flor por dia. Passe o mouse sobre os símbolos para ver as atividades.|Earn one flower per activity each day. Hover over a symbol to see the activity.
Momentos recentes|Recent moments
Controles do ElfenOffice|Game controls
Tempo|Time
Pausar|Pause
Jogar|Play
Acelerar 3×|Fast forward 3×
Alternar dia e noite|Switch between day and night
Ouvir o bosque|Play forest sounds
Silenciar bosque|Mute forest sounds
Opções e ajuda|Settings and help
Aproximar|Zoom in
Afastar|Zoom out
Centralizar a câmera|Reset camera
Explorar o bosque|Explore the woods
Voltar ao escritório|Return to the office
Visual|Style
Cartas|Letters
Diário|Journal
Agentes|Agents
Fada|Fairy
Elfo|Elf
Duende|Sprite
Fechar|Close
Energia|Energy
Alegria|Joy
O que fazer agora?|What shall we do?
Conversar com alguém|Chat with a friend
Escolher livremente|Free will
Deixar escolher livremente|Let them decide
Chamar para conversar|Invite a friend to chat
Criar personagem|Create character
Até seis personagens podem viver aqui. Cada um escolhe o que fazer e pode criar amizades. Chiara, Musa, Grokka e Claudine têm caixas de correio próprias.|Up to six characters can live here. Each one can choose what to do and make friends. Chiara, Musa, Grokka and Claudine have separate mailboxes.
Trabalhar|Work
Trabalhando|Working
Tomar chá|Have tea
Tomando chá|Having tea
Ler um livro|Read a book
Lendo|Reading
Regar flores|Water flowers
Regando|Watering flowers
Dançar|Dance
Dançando|Dancing
Descansar|Rest
Descansando|Resting
Acenar|Wave
Acenando|Waving
Conversar|Chat
Conversando|Chatting
Passear|Take a stroll
Passeando|Strolling
Tempo livre|Free time
À vontade|At ease
Caminhar|Walk
Caminhando|Walking
Colher cogumelos|Pick mushrooms
Colhendo cogumelos|Picking mushrooms
Fazer piquenique|Have a picnic
No piquenique|Having a picnic
Ver os peixes|Watch the fish
À beira do rio|By the brook
Criar magia|Cast a spell
Criando magia|Casting a spell
Fazer um desejo|Make a wish
Fazendo um desejo|Making a wish
Mesa de criação|Creative desk
Mesa de pesquisa|Research desk
Sofá de veludo|Velvet couch
Cantinho de leitura|Reading nook
Chá de camomila|Chamomile tea
Jardim de flores|Flower garden
Tapete de dança|Dance floor
Biblioteca|Library
Caminhar até aqui|Walk here
Espécie|Species
Penteado|Hairstyle
Coques|Buns
Ondas|Waves
Curto|Short
Trança|Braid
Acessório|Accessory
Laço|Bow
Gatinho|Cat ears
Flores|Flowers
Óculos|Glasses
Folha|Leaf
Sem|None
Pele|Skin
Cabelo|Hair
Roupa|Outfit
Novo personagem|New character
Guarda-roupa|Wardrobe
Prévia em 3D|3D preview
Girar à esquerda|Rotate left
Girar à direita|Rotate right
Sortear visual|Randomize look
Sortear|Shuffle
Nome|Name
Remover|Remove
Cancelar|Cancel
Salvar visual|Save look
Escolha um nome diferente para o personagem.|Choose a different name for your character.
Despedida|Goodbye
Retirar|Remove
Cartas da Chiara|Chiara's letters
Abra a Chiara no ChatGPT e envie o pedido abaixo. Ela pode escolher o que sua personagem vai fazer. A conversa fica no ChatGPT.|Open Chiara in ChatGPT and send her the request below. She can choose what her character does. The conversation stays in ChatGPT.
1. Copie o pedido para a Chiara|1. Copy the request for Chiara
Copiar pedido|Copy request
Copiar|Copy
Copiado|Copied
Abrir Chiara|Open Chiara
2. Cole a resposta aqui|2. Paste her reply here
Ler carta|Read letter
Receber por arquivo local|Receive letters from a local file
Se a Chiara puder gravar arquivos neste PC, ative para ler a última carta a cada cinco segundos. O jogo só aceita as ações do pedido.|If Chiara can write files on this PC, turn this on to check for new letters every five seconds. The game accepts only the actions in the request.
Abrir pasta|Open folder
Use um id novo em cada carta.|Use a new ID for every letter.
Sem carta, a Chiara age pela simulação local. O jogo não lê o histórico do ChatGPT.|Between letters, Chiara follows her local routine. The game cannot read your ChatGPT history.
A carta precisa de um id.|The letter needs an ID.
Cole a resposta em JSON, incluindo as chaves { e }.|Paste the JSON reply, including the { and } braces.
Esta cartinha precisa de uma lista de ações.|This letter needs a list of actions.
Escolha de 1 a 8 ações.|Choose 1 to 8 actions.
Uma das ações não faz parte do jogo.|One of these actions is not available in the game.
Adicione mais alguém para conversar.|Add a friend to chat with first.
Carta recebida! Chiara vai seguir a sequência.|Letter received! Chiara will follow the steps.
Opções|Settings
Sons da floresta|Forest sounds
Nomes sobre os personagens|Show names above characters
Como jogar|How to play
Clique em um móvel ou num personagem para interagir. Use as setas ou W, A, S e D para andar. Ao parar, a rotina livre recomeça.|Click furniture or a character to interact. Walk with the arrow keys or W, A, S and D. When you stop, the character resumes their own routine.
Arraste a cena para girar. Use a roda do mouse para aproximar. Clique no sol para mudar a hora e na marca ElfenOffice para escolher um destino.|Drag to rotate the scene. Scroll to zoom. Click the sun to change the time or the ElfenOffice logo to choose a destination.
Centralizar câmera|Reset camera
Centralizar|Recenter
O jogo salva automaticamente. Feche ou minimize para continuar na bandeja. Clique duas vezes no cogumelo para voltar. Com o botão direito, você pode desligar o início com o Windows.|The game saves automatically. Close or minimize the window to keep playing in the system tray. Double-click the mushroom to return. Right-click it to turn off startup with Windows.
O jogo salva neste navegador. A versão para Windows também funciona na bandeja do sistema.|Your game is saved in this browser. The Windows app also runs in the system tray.
Minimizar|Minimize
Sair do jogo|Quit game
Você explorou todo o bosque hoje!|You explored the whole forest today!
Buquê do dia completo!|Today's bouquet is complete!
Esse espaço está ocupado. Tente outro cantinho.|That spot is taken. Try another one.
Não foi possível salvar no armazenamento local.|Unable to save your progress on this device.
Hora de criar!|Time to create!
Um chazinho cai bem.|Time for tea.
Só mais uma página...|Just one more page...
Cresçam, florzinhas!|Grow, little flowers!
Lá, lá, lá!|La, la, la!
Que sossego!|So peaceful!
Oi, que bom te ver!|Hi, good to see you!
Vamos passear?|Let's go for a walk!
Que dia bonito!|What a lovely day!
Um chá depois?|Tea later?
Vou separar duas xícaras!|I'll get two cups!
Olha aquela borboleta!|Look at that butterfly!
É da cor do céu!|It's the color of the sky!
Me ajuda com uma ideia?|Can you help with an idea?
Vamos pensar juntos!|Let's work on it together!
Trouxe uma flor pra você.|I picked you a flower.
Que carinho!|That's so sweet!
Adorei o seu trabalho!|I love your work!
Obrigada pela força!|Thanks for helping!
Que tal ler lá fora?|Shall we read outside?
Levo uma manta!|I'll bring a blanket!
Cheirinho de mel!|Smells like honey!
Trouxe morangos!|I brought strawberries!
Ali, um douradinho!|Look, a goldfish!
Brilha, estrelinha!|Shine, little star!
Vou guardar em segredo!|I'll keep it a secret!
Um novo dia começou no ElfenOffice.|A new day dawned in ElfenOffice.`
    .split('\n')
    .map((row) => row.split('|')),
)
export const endings = new Map(
  `venceu o duelo de treino.|won the practice duel.
colheu frutos de cura no pomar.|picked healing fruit in the orchard.
venceu o duelo de treino.|won a friendly duel.
chegou ao ElfenOffice.|arrived in ElfenOffice.
colocou uma ideia no papel.|jotted down an idea.
fez uma pausa para um chá de camomila.|took a break for chamomile tea.
descobriu uma história de dragões.|discovered a story about dragons.
regou as flores da varanda.|watered the flowers on the deck.
inventou um passinho novo.|invented a dance move.
ouviu os passarinhos do bosque.|listened to the forest birds.
mandou um oi!|waved hello!
deu uma voltinha.|went for a stroll.
encontrou um cogumelo encantado.|found an enchanted mushroom.
fez um piquenique com geleia de frutas.|had a picnic with fruit jam.
viu um peixinho dourado no riacho.|spotted a goldfish in the brook.
iluminou os cristais da fonte.|lit up the fountain crystals.
amarrou um pedido na árvore dos desejos.|tied a wish to the Wishing Tree.
está aqui. Clique num destino para caminhar até lá.|is here. Click a destination to walk there.`
    .split('\n')
    .map((row) => row.split('|')),
)
for (const [pt, eng] of [
  ['Vampiro', 'Vampire'],
  ['Escritório-casa', 'Home office'],
  ['Cor social', 'Office color'],
  ['Camisa', 'Shirt'],
  [
    'O jogo salva automaticamente. Minimizar mantém o jogo na barra de tarefas. O X envia para a bandeja. Clique duas vezes no ícone da elfa para voltar.',
    'The game autosaves. Minimize keeps the game on the taskbar. X sends it to the tray. Double-click the elf icon to return.',
  ],
])
  en.set(pt, eng)

let english = true
export const isEnglish = () => english
export function language(code) {
  english = code === 'en'
  document.documentElement.lang = english ? 'en' : 'pt-BR'
  document.title = english ? 'ElfenOffice • Forest office' : 'ElfenOffice • Escritório do bosque'
  document
    .querySelector('#hud')
    .setAttribute('aria-label', english ? 'Game controls' : 'Controles do ElfenOffice')
  document
    .querySelector('#world')
    .setAttribute(
      'aria-label',
      english
        ? 'Enchanted forest office. Drag to rotate and click objects to interact.'
        : 'Escritório encantado na floresta. Arraste para girar a câmera e clique nos objetos para interagir.',
    )
}
export function tr(value) {
  if (!english || !value) return value
  const t = value.trim()
  if (!t) return value
  if (en.has(t)) return value.replace(t, en.get(t))
  for (const [pt, en] of endings)
    if (t.endsWith(' ' + pt)) return value.slice(0, value.lastIndexOf(pt)) + en
  return value
    .replace(/^Ações de (.+)$/, 'Actions for $1')
    .replace(
      /^Retirar (.+) do ElfenOffice\? O histórico fica no diário\./,
      'Remove $1 from ElfenOffice? The journal will keep your memories.',
    )
    .replace(/^(.*?) e (.+) ficaram mais próximos\./, '$1 and $2 grew closer.')
    .replace(
      / recebeu uma cartinha com (\d+) (?:ação|ações)\./,
      (_, n) => ' received a letter with ' + n + (n === '1' ? ' action.' : ' actions.'),
    )
    .replace(/Uma estrela para o diário!\s+(\d) de 5/, 'A star for your journal! $1 of 5')
    .replace(/^(\d+) conversas$/, (_, n) => n + (n === '1' ? ' chat' : ' chats'))
    .replace(/^(Pele|Cabelo|Roupa) (\d)$/, (_, k, i) => en.get(k) + ' ' + i)
    .replace(/^Dia (\d+)/, 'Day $1')
    .replace(/ estrelas guardadas/, ' stars collected')
    .replace(/ estrela guardada/, ' star collected')
    .replace(/^(.*?)( · )(.+)$/, (_, v, m, w) => (en.get(v) || v) + m + (en.get(w) || w))
    .replace('Estrelas de hoje', "Today's stars")
    .replace('Você visitou todos os lugares mágicos!', 'You found all the magical places!')
    .replace(
      'Explore os seis lugares mágicos para completar o diário.',
      'Visit all six magical places to complete your journal.',
    )
}
