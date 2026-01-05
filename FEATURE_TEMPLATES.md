# 新功能：规则模板系统

## 更新内容

✨ **全新规则模板系统** - 一键应用流行的文件组织方法！

### 核心改进

1. **5 个内置模板**
   - PARA Method（推荐）
   - Getting Things Done (GTD)
   - Zettelkasten
   - Johnny.Decimal
   - Simple Organization

2. **两种加载方式**
   - 从设置页面快速加载
   - 从规则管理窗口加载

3. **灵活的应用选项**
   - 替换现有规则
   - 添加到现有规则
   - 完全自定义编辑

### 使用示例

#### 快速开始（使用 PARA 模板）

1. 打开插件设置
2. 点击 "Load Template" 按钮
3. 选择 "PARA Method"
4. 确认加载

您的文件将自动分类到：
- `1-Projects` - 当前项目
- `2-Areas` - 责任领域
- `3-Resources` - 参考资料
- `4-Archives` - 归档内容

### 技术实现

#### 新增文件

- `src/rule-templates.ts` - 模板定义和管理

#### 修改文件

- `src/main.ts` - 添加模板选择界面和加载逻辑

#### 新增组件

- `TemplateSelectionModal` - 模板选择对话框
- `loadTemplate()` - 模板加载方法

### 代码示例

```typescript
// 获取所有可用模板
import { RULE_TEMPLATES } from './rule-templates';

// 从模板创建规则
import { createRulesFromTemplate } from './rule-templates';
const rules = createRulesFromTemplate(template);
```

### 详细文档

请参阅 [TEMPLATE_GUIDE.md](./TEMPLATE_GUIDE.md) 获取完整的使用指南。

---

## 为什么需要规则模板？

### 问题
- 手动创建规则太繁琐
- 不知道如何定义好的组织系统
- 需要参考成熟的方法论

### 解决方案
- 一键加载经过验证的组织系统
- 基于业界最佳实践
- 可自定义和扩展

### 优势
- ⚡ 快速设置 - 30秒完成配置
- 🎯 专业方法 - 基于成熟的生产力系统
- 🔧 灵活定制 - 可根据需求调整
- 📚 多种选择 - 5个不同风格的模板

---

## 下一步计划

- [ ] 添加更多模板（如 Bullet Journal、BASB 等）
- [ ] 支持用户自定义模板导入/导出
- [ ] 模板预览功能
- [ ] 模板推荐系统（基于用户使用场景）

---

**立即体验规则模板，让文件管理更加轻松！**
