# PARA 分类法使用指南

## 什么是 PARA？

PARA 是一套由 Tiago Forte 提出的个人知识管理系统，将信息分为四个类别：

1. **Projects (项目)** - 有明确目标和截止日期的短期工作
2. **Areas (责任领域)** - 需要持续关注的生活/工作领域
3. **Resources (资源库)** - 参考资料和学习材料
4. **Archives (归档)** - 已完成或不再活跃的内容

## 导入 PARA 规则配置

插件提供了预配置的 PARA 分类规则，你可以直接使用：

### 方法一：手动配置

1. 打开插件设置
2. 点击 "Manage Rules"
3. 参考 `para-rules-example.json` 文件中的规则配置
4. 逐个添加规则

### 方法二：直接导入配置

1. 在 `.obsidian/plugins/ai-file-organizer/` 目录找到 `data.json`
2. 将 `para-rules-example.json` 中的 `folderRules` 复制到 `data.json`
3. 填写你的 `apiKey` 和 `apiBaseUrl`
4. 重启 Obsidian

## PARA 规则说明

### 1. Projects (1-Projects/)
- **适用内容**：有明确目标和截止日期的项目
- **关键词**：project, deadline, goal, task, milestone, sprint
- **示例**：
  - 网站重构项目
  - 写作计划
  - 产品发布计划
  - 课程学习项目

### 2. Areas (2-Areas/)
- **适用内容**：需要持续维护的生活/工作领域
- **关键词**：area, responsibility, health, finance, career
- **示例**：
  - 健康管理
  - 财务规划
  - 职业发展
  - 人际关系

### 3. Resources (3-Resources/)
- **适用内容**：参考资料、学习材料、工具文档
- **关键词**：resource, reference, tutorial, documentation
- **示例**：
  - TypeScript 学习笔记
  - 设计模式参考
  - 工具使用教程
  - API 文档摘要

### 4. Archives (4-Archives/)
- **适用内容**：已完成的项目、过时的信息
- **关键词**：archive, completed, finished, old, inactive
- **示例**：
  - 2023年度总结
  - 已完成的项目文档
  - 历史会议记录

### 5. Daily Notes (0-Daily/)
- **适用内容**：每日记录、临时想法、快速笔记
- **关键词**：daily, journal, diary, today, inbox
- **示例**：
  - 每日日记
  - 随手记录
  - 临时待办事项

### 6. Meeting Notes (1-Projects/Meetings/)
- **适用内容**：各类会议记录和纪要
- **关键词**：meeting, discussion, agenda, minutes
- **示例**：
  - 团队会议记录
  - 客户会议纪要
  - 头脑风暴会议

## 自动分类功能

### 启用自动分类

1. 打开插件设置
2. 在 "Organization Settings" 中
3. 开启 "Auto-organize" 开关

### 工作原理

当你创建新文件时：
1. 插件等待 3 秒，让你添加内容
2. 当你停止编辑后 2 秒，开始分析
3. AI 分析文件内容
4. 自动移动到最合适的文件夹
5. 显示通知告知新位置

### 自动分类的条件

文件会在以下条件下自动分类：
- ✅ "Auto-organize" 开关已开启
- ✅ 配置了有效的 API Key
- ✅ 至少有一条文件夹规则
- ✅ 文件内容超过 10 个字符
- ✅ 文件不在排除文件夹中
- ✅ AI 置信度 ≥ 30%

### 注意事项

- 自动分类只对新创建的文件生效
- 文件移动后可以手动移回
- 置信度低的文件不会自动移动
- 可以随时关闭自动分类功能

## 测试文件

在 `test-documents/` 文件夹中提供了测试文件：

1. **网站重构项目.md** → 应分类到 `1-Projects/`
2. **健康管理.md** → 应分类到 `2-Areas/`
3. **TypeScript学习笔记.md** → 应分类到 `3-Resources/`
4. **2023年度总结.md** → 应分类到 `4-Archives/`
5. **2024-01-04 每日笔记.md** → 应分类到 `0-Daily/`
6. **产品规划会议.md** → 应分类到 `1-Projects/Meetings/`

### 测试步骤

1. 将测试文件复制到你的 vault 根目录
2. 配置好 API Key 和 PARA 规则
3. 使用命令 "Organize all files"
4. 观察文件是否被正确分类

或者：

1. 开启自动分类功能
2. 在 vault 中创建新文件
3. 输入一些内容（例如："今天学习了 React Hooks..."）
4. 等待几秒，观察文件是否自动移动

## 优化建议

### 1. 调整规则描述
根据实际使用情况，优化规则的描述和关键词，使分类更准确。

### 2. 设置排除文件夹
在设置中添加不需要自动分类的文件夹：
```
.obsidian, .trash, Templates, 0-Daily
```

### 3. 定期整理
- 每周检查 `0-Daily/` 中的笔记
- 将有价值的内容手动移到合适的分类
- 将已完成的项目移到 `4-Archives/`

### 4. 置信度调整
如果发现很多文件分类不准确，可以修改 `file-organizer.ts` 中的置信度阈值：
```typescript
// 将 0.3 调整为 0.5 以提高准确率
if (classification.confidence < 0.5) {
    ...
}
```

## 常见问题

### Q: 文件被分错了怎么办？
A: 直接手动移回正确的位置。可以优化规则描述使其更准确。

### Q: 自动分类太激进了？
A: 关闭自动分类，改用手动命令 "Organize current file"。

### Q: 如何防止某些文件被移动？
A: 将文件所在文件夹添加到排除列表中。

### Q: 能否自定义等待时间？
A: 可以修改 `main.ts` 中的延迟时间（默认 3 秒创建，2 秒编辑）。

## 更多资源

- [PARA Method 官方介绍](https://fortelabs.com/blog/para/)
- [Building a Second Brain](https://www.buildingasecondbrain.com/)
