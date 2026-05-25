#!/bin/bash
# Run this once in the Shell tab to push PageForge to GitHub.
# Your GITHUB_PAT is already saved as a secret.
set -e

echo "Configuring git identity..."
git config user.email "59798031-namondomukete@users.noreply.replit.com"
git config user.name "namondomukete-lab"

echo "Adding GitHub remote..."
git remote remove github 2>/dev/null || true
git remote add github "https://namondomukete-lab:${GITHUB_PAT}@github.com/namondomukete-lab/pageforge.git"

echo "Pushing to GitHub..."
git push github main --force

echo "Done! View at: https://github.com/namondomukete-lab/pageforge"
