# 配色与意愿：暂不接入 LLM（存档决策）

**决定日期**：2026-05-06  

- **不引入**对话式智能体 / LLM 做配色决策；**合规与色盘仍由 `refresh-generate.ts` 规则闭环**。  
- **改进路径**：扩展正文/标签 keyword、`dreamyPinkWeight` 等**可测规则**，减轻「强绿锚点 + 模版感」，例如梦幻/公主/粉系 **点睛粉轨**、略减贴锚、辅色按 warm/cool/neu **差异化**。  
- **若未来接入模型**：建议只产出 **结构化偏差**（已写在 `guide-steps-llm.ts` 注释），再由本文件规则消费。  

**相关实现**：见 `progress.md` 当日条目；`buildGenerateInputHash` 契约版本随生成器变更递增。
