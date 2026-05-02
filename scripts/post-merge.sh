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

echo "Post-merge setup complete."
