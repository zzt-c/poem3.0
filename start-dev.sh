#!/bin/bash

# 诗境寻踪(AI-Poetry) 开发环境启动脚本
echo "🚀 启动诗境寻踪开发环境..."

# 检查Node.js版本
echo "📋 检查环境配置..."
node_version=$(node --version)
echo "Node.js 版本: $node_version"

# 安装依赖
echo "📦 安装项目依赖..."
npm install

echo "📦 安装后端依赖..."
cd backend && npm install && cd ..

# 检查环境变量文件
echo "🔧 检查环境配置..."
if [ ! -f ".env" ]; then
    echo "⚠️  警告: .env 文件不存在，请根据 .env.example 创建"
fi

if [ ! -f "backend/.env" ]; then
    echo "⚠️  警告: backend/.env 文件不存在，请根据 backend/.env.example 创建"
fi

# 启动服务
echo "🎯 启动开发服务..."

# 使用 concurrently 同时启动前后端服务
if command -v concurrently &> /dev/null; then
    echo "使用 concurrently 启动服务..."
    npx concurrently \
        "cd backend && npm run dev" \
        "npm run dev" \
        --names "后端,前端" \
        --prefix-colors "blue,green"
else
    echo "concurrently 未安装，请手动启动服务："
    echo "终端1: npm run backend:dev"
    echo "终端2: npm run dev"
    echo "安装 concurrently: npm install -g concurrently"
fi