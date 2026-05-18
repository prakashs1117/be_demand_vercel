# Agents

AI agent configurations and prompt templates for specific tasks and domains.

## Purpose

Agents are configured AI assistants that:
- Have specific roles and responsibilities
- Use contexts from `/contexts`
- Leverage skills from `/skills`
- Follow defined workflows

## Structure

Each agent should include:
```
agents/
└── agent-name/
    ├── README.md          # Agent documentation
    ├── config.json        # Agent configuration
    ├── prompt.md          # System prompt
    └── contexts/          # Links to relevant contexts
```

## Creating an Agent

Ask your executive assistant:
```
"Create an agent for [task/domain]"
```

## Agent Configuration

Agents should define:
- Purpose and capabilities
- Associated contexts
- Available skills
- Interaction patterns
