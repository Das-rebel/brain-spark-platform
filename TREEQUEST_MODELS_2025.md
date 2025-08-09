# TreeQuest AI Framework - 2025 Model Support

## Overview

TreeQuest has been updated to support the latest AI models from 2025, including new open-source models (Llama 3.3, Qwen 2.5, DeepSeek) and commercial providers (xAI Grok, Mistral, OpenRouter). This document outlines the enhanced capabilities and routing strategies.

## Supported Providers & Models

### Commercial AI Providers

#### OpenAI
- **Model**: `gpt-4o` (Latest GPT-4o model)
- **Cost**: $0.005 per 1K tokens
- **Max Tokens**: 4,096
- **Strengths**: Reliable, balanced performance
- **Use Cases**: General tasks, coding, analysis

#### Anthropic (Claude)
- **Model**: `claude-3-5-sonnet-20241022` (Latest Claude 3.5 Sonnet)
- **Cost**: $0.003 per 1K tokens
- **Max Tokens**: 8,192
- **Strengths**: High-quality reasoning, safety
- **Use Cases**: Complex analysis, ethical reasoning, detailed explanations

#### Google Gemini
- **Model**: `gemini-2.0-flash-exp` (Latest Gemini 2.0 Flash)
- **Cost**: $0.001 per 1K tokens
- **Max Tokens**: 8,192
- **Strengths**: Multi-modal, fast inference, cost-effective
- **Use Cases**: Complex tasks, multimodal processing, research

#### Mistral AI
- **Model**: `mistral-large-latest` (Latest Mistral Large)
- **Cost**: $0.004 per 1K tokens
- **Max Tokens**: 8,192
- **Strengths**: European AI, strong reasoning, multilingual
- **Use Cases**: Complex reasoning, multilingual tasks, code generation

#### xAI (Grok)
- **Model**: `grok-beta` (Latest Grok model)
- **Cost**: $0.002 per 1K tokens
- **Max Tokens**: 4,096
- **Strengths**: Real-time information, creative responses
- **Use Cases**: Current events, creative tasks, humor

### Open Source & Cost-Effective Providers

#### Cerebras
- **Model**: `llama3.3-70b` (Latest Llama 3.3 70B on Cerebras)
- **Cost**: $0.00015 per 1K tokens (Ultra-fast inference)
- **Max Tokens**: 8,192
- **Strengths**: Extremely fast, cost-effective
- **Use Cases**: High-throughput tasks, rapid prototyping

#### Together AI
- **Model**: `meta-llama/Llama-3.3-70B-Instruct-Turbo` (Latest Llama 3.3 70B)
- **Cost**: $0.0003 per 1K tokens (Very competitive pricing)
- **Max Tokens**: 8,192
- **Strengths**: Hosted open-source models, good balance
- **Use Cases**: Cost-sensitive tasks, open-source preference

#### Groq
- **Model**: `llama-3.3-70b-versatile` (Latest Llama 3.3 70B on Groq)
- **Cost**: $0.00008 per 1K tokens (Ultra-fast inference)
- **Max Tokens**: 8,192
- **Strengths**: Fastest inference, lowest latency
- **Use Cases**: Real-time applications, rapid iterations

#### DeepSeek
- **Model**: `deepseek-chat` (Latest DeepSeek model)
- **Cost**: $0.0002 per 1K tokens (Extremely competitive)
- **Max Tokens**: 4,096
- **Strengths**: Chinese AI innovation, very cost-effective
- **Use Cases**: Budget-conscious tasks, research, experimentation

#### Ollama (Local)
- **Model**: `llama3.3:70b` (Latest Llama 3.3 70B if available locally)
- **Cost**: $0.00 (Free for local use)
- **Max Tokens**: 8,192
- **Strengths**: Complete privacy, no API costs
- **Use Cases**: Sensitive data, offline work, unlimited usage

#### Hugging Face
- **Model**: `Qwen/Qwen2.5-72B-Instruct` (Latest Qwen 2.5 72B)
- **Cost**: $0.00 (Free tier available)
- **Max Tokens**: 4,096
- **Strengths**: Latest Chinese open-source model, research-friendly
- **Use Cases**: Research, experimentation, multilingual tasks

#### OpenRouter
- **Model**: `anthropic/claude-3.5-sonnet` (Route to Claude via OpenRouter)
- **Cost**: $0.003 per 1K tokens (OpenRouter pricing)
- **Max Tokens**: 8,192
- **Strengths**: Access to multiple premium models through one API
- **Use Cases**: Model comparison, fallback routing, unified access

## Intelligent Routing Strategy

### Task Complexity-Based Routing

#### Simple Tasks
- **Speed Priority**: groq → ollama → deepseek → cerebras → huggingface → together → xai → openai
- **Balance Priority**: ollama → deepseek → groq → together → cerebras → openai → gemini → mistral
- **Accuracy Priority**: together → openai → gemini → mistral → openrouter → groq → cerebras

#### Medium Tasks
- **Speed Priority**: groq → deepseek → together → cerebras → ollama → xai → openai → gemini
- **Balance Priority**: together → deepseek → groq → openai → gemini → mistral → ollama → cerebras
- **Accuracy Priority**: gemini → together → openai → mistral → openrouter → groq → cerebras

#### Complex Tasks
- **Speed Priority**: groq → together → deepseek → openai → cerebras → gemini → xai
- **Balance Priority**: together → gemini → openai → mistral → openrouter → groq → deepseek → cerebras
- **Accuracy Priority**: gemini → together → openai → mistral → openrouter → groq → cerebras

#### Expert Tasks
- **Speed Priority**: gemini → together → openai → mistral → groq → deepseek → cerebras
- **Balance Priority**: gemini → together → openai → mistral → openrouter → groq → deepseek → cerebras
- **Accuracy Priority**: gemini → together → openai → mistral → openrouter → groq → cerebras

### Speed-Based Routing

- **Urgent**: groq → ollama → deepseek → cerebras → together → xai → openai → gemini
- **Normal**: ollama → deepseek → together → groq → openai → cerebras → gemini → mistral
- **Quality**: gemini → together → openai → mistral → openrouter → groq → cerebras → ollama

## Provider Confidence Scores

- **Gemini**: 0.88 (Strong multimodal capabilities)
- **OpenAI**: 0.90 (Reliable commercial provider)
- **Mistral**: 0.86 (High-quality European AI)
- **OpenRouter**: 0.87 (Premium model access)
- **Together**: 0.85 (Good open-source hosting)
- **Cerebras**: 0.82 (Fast inference, decent quality)
- **Groq**: 0.80 (Ultra-fast but variable)
- **xAI**: 0.78 (Creative, real-time info)
- **DeepSeek**: 0.76 (Strong Chinese models)
- **Ollama**: 0.75 (Local, model-dependent)
- **HuggingFace**: 0.70 (Variable quality)

## Cost Optimization

### Most Cost-Effective (per 1K tokens)
1. **Ollama**: $0.00 (Local/Free)
2. **HuggingFace**: $0.00 (Free tier)
3. **Groq**: $0.00008
4. **Cerebras**: $0.00015
5. **DeepSeek**: $0.0002
6. **Together**: $0.0003

### Best Value for Quality
1. **Gemini**: $0.001 (Excellent quality/cost ratio)
2. **xAI**: $0.002 (Good for creative tasks)
3. **DeepSeek**: $0.0002 (Surprising quality for price)
4. **Together**: $0.0003 (Solid open-source performance)

## Usage Examples

### Fast Execution (Speed Priority)
```python
from enhanced_treequest_controller import fast_execution

result = await fast_execution("What is machine learning?")
# Routes to: groq → ollama → deepseek → cerebras → ...
```

### Accurate Execution (Quality Priority)
```python
from enhanced_treequest_controller import accurate_execution

result = await accurate_execution("Explain quantum computing principles")
# Routes to: gemini → together → openai → mistral → ...
```

### Cost-Optimized Execution
```python
from enhanced_treequest_controller import cost_optimized_execution

result = await cost_optimized_execution("Simple calculation task")
# Routes to: ollama → huggingface → groq → deepseek → ...
```

### Local-Only Execution
```python
from enhanced_treequest_controller import local_execution

result = await local_execution("Private data processing task")
# Uses only: ollama → huggingface (no external APIs)
```

## API Key Requirements

### Required Environment Variables
- `OPENAI_API_KEY` - OpenAI models
- `ANTHROPIC_API_KEY` - Claude models  
- `GOOGLE_API_KEY` - Gemini models
- `CEREBRAS_API_KEY` - Cerebras inference
- `TOGETHER_API_KEY` - Together AI models
- `GROQ_API_KEY` - Groq fast inference
- `XAI_API_KEY` - xAI Grok models
- `MISTRAL_API_KEY` - Mistral AI models
- `DEEPSEEK_API_KEY` - DeepSeek models
- `OPENROUTER_API_KEY` - OpenRouter access
- `HUGGINGFACE_API_KEY` - Optional for increased limits
- `OLLAMA_API_KEY` - Not required for local Ollama

### Minimum Setup
TreeQuest can work with any single provider, but optimal performance requires at least:
1. One fast provider (Groq, Cerebras, or Ollama)
2. One high-quality provider (Gemini, OpenAI, or Mistral)
3. One cost-effective provider (DeepSeek, Together, or HuggingFace)

## Performance Characteristics

### Speed Rankings (Inference Time)
1. **Groq**: ~100ms (fastest)
2. **Cerebras**: ~200ms (ultra-fast)
3. **Together**: ~500ms (fast)
4. **DeepSeek**: ~800ms (good)
5. **OpenAI**: ~1000ms (standard)
6. **Others**: 1000ms+ (standard)

### Quality Rankings (Output Quality)
1. **Gemini**: Excellent multimodal reasoning
2. **OpenAI**: Reliable, consistent quality
3. **Mistral**: Strong reasoning, multilingual
4. **Together**: Good open-source performance
5. **DeepSeek**: Surprising quality for cost
6. **Others**: Variable but capable

### Cost Rankings (Most to Least Expensive)
1. **OpenAI**: $0.005/1K tokens
2. **Mistral**: $0.004/1K tokens
3. **OpenRouter**: $0.003/1K tokens
4. **xAI**: $0.002/1K tokens
5. **Gemini**: $0.001/1K tokens
6. **Together**: $0.0003/1K tokens
7. **DeepSeek**: $0.0002/1K tokens
8. **Cerebras**: $0.00015/1K tokens
9. **Groq**: $0.00008/1K tokens
10. **Ollama/HF**: $0.00 (Free)

## Migration Guide

### From Previous TreeQuest Version
1. Update API keys for new providers in environment
2. Test routing with `python3 test_updated_treequest.py`
3. Adjust routing preferences based on your use case
4. Monitor costs and performance with new models

### Provider-Specific Notes
- **DeepSeek**: Excellent value, strong for coding tasks
- **xAI Grok**: Good for current events, creative writing
- **Mistral**: Strong European alternative, privacy-focused
- **OpenRouter**: Unified access to multiple premium models
- **Updated Models**: All providers now use latest 2025 model versions

This updated TreeQuest framework provides unprecedented flexibility in AI model selection, cost optimization, and performance tuning for 2025 and beyond.