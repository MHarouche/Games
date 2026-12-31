# ElfenOffice development

Use this directory for all game changes. Keep source paths, documentation and commit messages in English. Keep Brazilian Portuguese available in the same game.

After every requested game change, run the build and tests. Review the diff for private information, commit the game changes with a descriptive English message and push to the requested GitHub repository. Verify the remote revision. Local builds may already do this via the opt-in publication setting. Use ELFENOFFICE_NO_PUBLISH=1 for intermediate builds, then publish the complete change.

Never include local saves, personal chat links, credentials, agent letters, machine-specific settings or unrelated files in a public commit.
