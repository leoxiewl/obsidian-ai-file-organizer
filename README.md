# AI File Organizer for Obsidian

一个基于AI的Obsidian插件，可以根据自定义规则自动将文件整理到合适的文件夹中。

## 功能特点

- 🤖 **AI驱动**: 使用AI模型智能分析文件内容并分类
- 📁 **自定义规则**: 创建自己的文件夹规则，定义文件应该如何分类
- 🔑 **灵活配置**: 支持自定义API Base URL和API Key，兼容OpenAI和其他兼容API
- 🎯 **智能分类**: 基于文件内容、标题和关键词进行智能分类
- ⚡ **批量处理**: 一键整理所有文件或单独整理当前文件
- 🛡️ **安全可靠**: 支持排除文件夹，避免误操作系统文件
- ✨ **自动分类**: 创建新文件时自动分类（可选功能）
- 📚 **PARA方法**: 内置PARA分类法规则模板

## 快速开始

### 使用 PARA 分类法（推荐）

我们提供了基于 [PARA 方法](https://fortelabs.com/blog/para/) 的预配置规则，让你快速开始：

1. 查看 [PARA 使用指南](PARA-GUIDE.md) 了解详细说明
2. 使用 `para-rules-example.json` 中的规则配置
3. 开启自动分类功能，新文件自动归档

PARA 方法将笔记分为四大类：

- **Projects (项目)** - 有明确目标和截止日期
- **Areas (领域)** - 需要持续关注的生活/工作领域
- **Resources (资源)** - 参考资料和学习材料
- **Archives (归档)** - 已完成或不再活跃的内容

## 安装

### 从发布版安装
1. 下载最新的 `main.js`、`manifest.json` 和 `styles.css`
2. 在Obsidian vault中创建文件夹 `.obsidian/plugins/ai-file-organizer/`
3. 将下载的文件复制到该文件夹
4. 重启Obsidian
5. 在设置中启用 "AI File Organizer" 插件

### 从源码构建
```bash
# 克隆仓库
git clone https://github.com/yourusername/obsidian-ai-file-organizer.git

# 进入目录
cd obsidian-ai-file-organizer

# 安装依赖
npm install

# 构建
npm run build
```

## 配置

### 1. API配置

在插件设置中配置你的AI API:

- **API Base URL**: AI服务的基础URL
  - OpenAI: `https://api.openai.com/v1`
  - 其他兼容服务: 填入相应的URL

- **API Key**: 你的API密钥

- **Model**: 使用的模型名称
  - 推荐: `gpt-3.5-turbo` (快速且经济)
  - 高级: `gpt-4` (更准确但更贵)

### 2. 创建文件夹规则

1. 打开插件设置
2. 点击 "Manage Folder Rules"
3. 点击 "Add New Rule" 创建新规则

每个规则包含:
- **规则名称**: 给规则起一个描述性的名字
- **文件夹路径**: 目标文件夹的路径 (例如: `Projects/Work`)
- **描述**: 详细描述哪些类型的文件应该放在这个文件夹
- **关键词** (可选): 逗号分隔的关键词列表

#### 规则示例

**工作项目规则**
- 名称: Work Projects
- 路径: Projects/Work
- 描述: 与工作相关的项目笔记、会议记录、任务计划和项目文档
- 关键词: project, work, meeting, task, deadline

**个人日记规则**
- 名称: Daily Journal
- 路径: Journal/Daily
- 描述: 个人日记、每日反思、心情记录和生活感悟
- 关键词: diary, journal, today, feeling, reflection

**学习笔记规则**
- 名称: Learning Notes
- 路径: Learning
- 描述: 学习资料、课程笔记、教程记录和知识总结
- 关键词: learn, study, course, tutorial, notes

### 3. 排除文件夹

在设置中配置要排除的文件夹，这些文件夹中的文件不会被整理:
```
.obsidian, .trash, Templates
```

## 使用方法

### 整理所有文件

1. 点击侧边栏的文件夹树图标，或
2. 打开命令面板 (Ctrl/Cmd + P)
3. 运行 "AI File Organizer: Organize all files"

插件会:
- 分析所有markdown文件
- 使用AI确定最佳文件夹
- 自动移动文件到合适的位置
- 显示整理进度和结果

### 整理当前文件

1. 打开要整理的文件
2. 打开命令面板 (Ctrl/Cmd + P)
3. 运行 "AI File Organizer: Organize current file"

### 管理规则

1. 打开命令面板 (Ctrl/Cmd + P)
2. 运行 "AI File Organizer: Manage folder rules"
3. 添加、编辑或删除规则

## 工作原理

1. **文件分析**: 插件读取文件的标题和内容
2. **AI分类**: 将文件信息和所有规则发送给AI
3. **智能匹配**: AI分析文件并选择最匹配的规则
4. **置信度检查**: 只有当AI的置信度≥30%时才会移动文件
5. **安全移动**: 创建目标文件夹（如果不存在）并移动文件

## 配置示例

```json
{
  "apiBaseUrl": "https://api.openai.com/v1",
  "apiKey": "sk-xxxxxxxxxxxxx",
  "model": "gpt-3.5-turbo",
  "autoOrganize": false,
  "excludedFolders": [".obsidian", ".trash"],
  "folderRules": [
    {
      "id": "1",
      "name": "Work Projects",
      "path": "Projects/Work",
      "description": "Work-related notes, meeting minutes, project planning",
      "keywords": ["project", "work", "meeting"]
    }
  ]
}
```

## 提示和最佳实践

1. **从少量规则开始**: 先创建3-5个主要的分类规则，之后根据需要添加
2. **提供清晰的描述**: 规则描述越详细，AI的分类就越准确
3. **使用关键词**: 添加相关关键词可以提高分类准确度
4. **先测试单个文件**: 在整理所有文件前，先测试单个文件的效果
5. **定期检查结果**: AI不是100%准确，建议定期检查整理结果
6. **备份vault**: 在大规模整理前建议备份你的vault

## 常见问题

### Q: 支持哪些AI服务？
A: 支持所有兼容OpenAI API格式的服务，包括:
- OpenAI官方API
- Azure OpenAI
- 各种第三方兼容API
- 本地部署的兼容API服务

### Q: 文件会被覆盖吗？
A: 不会。如果目标位置已存在同名文件，插件会跳过移动并显示提示。

### Q: 可以撤销移动操作吗？
A: 可以使用Obsidian的文件历史功能，或手动移回原位置。

### Q: 为什么有些文件没有被移动？
A: 可能的原因:
- AI置信度低于30%
- 文件在排除文件夹中
- 目标位置已存在同名文件
- API调用失败

### Q: 会消耗多少API费用？
A: 使用gpt-3.5-turbo处理100个文件大约消耗$0.05-0.10美元。

## 隐私和安全

- 文件内容通过HTTPS发送到配置的API端点
- API密钥存储在Obsidian的本地配置中
- 不会收集或存储任何使用数据
- 建议使用受信任的API服务

## 开发

```bash
# 安装依赖
npm install

# 开发模式（自动重新编译）
npm run dev

# 构建生产版本
npm run build
```

## 贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License

## 支持

如果这个插件对你有帮助，欢迎:
- ⭐ Star这个项目
- 🐛 报告bug或提出建议
- 💡 分享你的使用经验

---

**注意**: 使用AI服务可能产生费用。请确保了解你使用的API服务的定价政策。
