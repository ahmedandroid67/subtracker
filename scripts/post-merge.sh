#!/bin/bash
set -e

echo "Running post-merge setup..."

# Install backend Python dependencies
echo "Installing backend dependencies..."
pip install -r backend/requirements.txt --quiet

# Install frontend Node dependencies
echo "Installing frontend dependencies..."
cd frontend && npm install --silent
cd ..

# Configure git to use tracked hooks directory (enables automatic GitHub sync)
echo "Configuring git hooks path..."
git config core.hooksPath scripts/hooks

echo "Post-merge setup complete."
