# How to Use Agents

## Available Agents

Run this to see all available agents:
```bash
ls -1 .claude/agents/
```

## Using an Agent

### Method 1: Direct Request
Simply ask Claude to use the agent:
```
"Use the code-review-frontend agent to review [file]"
"Act as the [agent-name] agent and [task]"
```

### Method 2: Reference Agent Configuration
Ask Claude to follow the agent's guidelines:
```
"Follow the prompt in .claude/agents/code-review-frontend/ and review this code"
```

### Method 3: View Agent Details
Check what the agent does:
```
"Show me the code-review-frontend agent configuration"
"What does the code-review-frontend agent do?"
```

## Example Usage

```
User: "Use the frontend code review agent to review src/components/Button.tsx"

Claude: [Reads .claude/agents/code-review-frontend/prompt.md and follows it to review the file]
```

## Creating New Agents

Ask your executive assistant:
```
"Create an agent for [purpose]"
"Set up a new agent that [does something]"
```
