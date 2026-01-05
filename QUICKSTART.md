# 快速开始指南

## 1. 安装依赖

```bash
cd obsidian-ai-file-organizer
npm install
```

## 2. 构建插件

```bash
npm run build
```

这会生成 `main.js` 文件。

## 3. 安装到Obsidian

1. 找到你的Obsidian vault文件夹
2. 进入 `.obsidian/plugins/` 目录
3. 创建文件夹 `ai-file-organizer`
4. 复制以下文件到该文件夹:
   - `main.js`
   - `manifest.json`
   - `styles.css`

## 4. 启用插件

1. 打开Obsidian
2. 进入 设置 → 社区插件
3. 关闭安全模式（如果开启）
4. 在已安装插件列表中找到 "AI File Organizer"
5. 启用插件

## 5. 配置插件

1. 进入插件设置
2. 填写API配置:
   - API Base URL: `https://api.openai.com/v1` (或其他兼容API)
   - API Key: 你的API密钥
   - Model: `gpt-3.5-turbo`

## 6. 创建文件夹规则

1. 在设置中点击 "Manage Rules"
2. 点击 "Add New Rule"
3. 填写规则信息:
   - 名称: 例如 "工作笔记"
   - 路径: 例如 "Work/Notes"
   - 描述: 详细描述文件类型
   - 关键词: 相关关键词

4. 保存规则

## 7. 开始使用

### 方法一: 通过命令面板
1. 按 `Ctrl+P` (Windows) 或 `Cmd+P` (Mac)
2. 输入 "organize"
3. 选择 "Organize current file" 或 "Organize all files"

### 方法二: 通过侧边栏图标
点击左侧边栏的文件夹树图标

## 开发模式

如果你想修改插件代码:

```bash
# 启动开发模式（自动重新编译）
npm run dev
```

然后在Obsidian中使用热重载插件或手动重启。

## 故障排除

### 插件不显示
- 确认已关闭安全模式
- 检查控制台是否有错误 (Ctrl+Shift+I)
- 确认文件复制到正确的位置

### API调用失败
- 检查API Key是否正确
- 确认API Base URL格式正确
- 查看控制台错误信息

### 文件没有移动
- 检查置信度是否过低
- 确认规则描述足够清晰
- 查看通知消息了解原因
