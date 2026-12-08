#!/usr/bin/env bash
# dev machine bootstrap - run once on a new laptop
set -euo pipefail

echo "==> Installing Homebrew packages"
brew bundle --file=./Brewfile

echo "==> Installing nvm + Node 22"
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm install 22
nvm alias default 22

echo "==> Global npm tools"
npm i -g pnpm typescript eslint prettier

echo "==> Git config"
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global core.editor "code --wait"

echo "==> VS Code settings"
mkdir -p "$HOME/Library/Application Support/Code/User"
cp ./vscode-settings.json "$HOME/Library/Application Support/Code/User/settings.json"

echo "Done. Restart your terminal."
