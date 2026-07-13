<script lang="ts">
  /**
   * AssistantPage — AI chat agent with messages, bubbles, reactions, attachments.
   * Uses Bubble, Message, MessageScroller, Attachment, Popover components.
   * Shimmer loading state while AI is "thinking".
   *
   * Source: research/sc-03-bubble-button-buttongroup-calendar.md,
   *         research/gap-11-ai.md
   */
  import { MessageScroller } from '$lib/components/ui/message';
  import {
    Bubble,
    BubbleContent,
    BubbleReactions,
    BubbleGroup,
  } from '$lib/components/ui/bubble';
  import { Avatar } from '$lib/components/ui/avatar';
  import { Button } from '$lib/components/ui/button';
  import { Popover } from '$lib/components/ui/popover';
  import {
    Attachment,
    AttachmentMedia,
    AttachmentContent,
    AttachmentTitle,
    AttachmentDescription,
    AttachmentActions,
    AttachmentGroup,
  } from '$lib/components/ui/attachment';
  import {
    Sparkles,
    Send,
    ThumbsUp,
    ThumbsDown,
    Copy,
    RotateCcw,
    Info,
    FileText,
    Paperclip,
  } from '@lucide/svelte';

  interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
    reactions?: string[];
    attachments?: { name: string; type: string; size: string }[];
    isError?: boolean;
    errorDetail?: string;
  }

  let messages = $state<ChatMessage[]>([
    {
      id: '1',
      role: 'user',
      content:
        'Summarize the deal pipeline for this week. Which deals are at risk?',
      timestamp: '2m ago',
    },
    {
      id: '2',
      role: 'assistant',
      content:
        "I analyzed your pipeline. Here's the summary:\n\n• **8 open deals** totaling $284K (weighted: $156K)\n• **2 deals at risk**: Globex renewal ($124K) — no activity in 5 days, and Umbrella compliance add-on ($15K) — stuck in Lead stage for 5 days\n• **1 deal closing soon**: Stark multi-year ($450K) — in Negotiation, expected close in 4 days\n\nRecommended actions:\n1. Follow up with Bob Martinez at Globex today\n2. Move Umbrella deal forward or mark as lost\n3. Prepare Stark contract for signing",
      timestamp: '1m ago',
      reactions: ['👍'],
      attachments: [
        { name: 'pipeline-analysis.pdf', type: 'PDF', size: '2.4 MB' },
      ],
    },
    {
      id: '3',
      role: 'user',
      content: 'Draft a follow-up email to Bob Martinez at Globex.',
      timestamp: '30s ago',
    },
    {
      id: '4',
      role: 'assistant',
      content:
        "Here's a draft:\n\n---\n\n**Subject:** Following up on your Globex renewal\n\nHi Bob,\n\nI hope your week is going well. I wanted to follow up on the 500-seat renewal we discussed — I haven't heard back and wanted to make sure we're still on track for the Q3 renewal.\n\nI've prepared the updated pricing and contract. Would you have 15 minutes this week to review?\n\nBest,\nArtem\n\n---\n\nWant me to adjust the tone or add specifics?",
      timestamp: 'just now',
      reactions: ['👍', '🔥'],
    },
  ]);

  let input = $state('');
  let isThinking = $state(false);

  function sendMessage() {
    if (!input.trim()) return;
    const msg: ChatMessage = {
      id: Math.random().toString(36).slice(2, 9),
      role: 'user',
      content: input.trim(),
      timestamp: 'just now',
    };
    messages = [...messages, msg];
    input = '';
    isThinking = true;

    // Simulate AI response
    setTimeout(() => {
      isThinking = false;
      messages = [
        ...messages,
        {
          id: Math.random().toString(36).slice(2, 9),
          role: 'assistant',
          content:
            "I can help with that. Let me pull up the relevant data from your CRM...\n\nBased on the contact records and recent activity, here's what I found. Would you like me to take any action?",
          timestamp: 'just now',
        },
      ];
    }, 2000);
  }

  function addReaction(msgId: string, reaction: string) {
    messages = messages.map((m) =>
      m.id === msgId
        ? { ...m, reactions: [...(m.reactions ?? []), reaction] }
        : m,
    );
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }
</script>

<svelte:head><title>AI Assistant · Kinetic-CRM</title></svelte:head>

<div class="assistant-page">
  <!-- Header -->
  <header class="header">
    <div class="header-left">
      <div class="ai-icon">
        <Sparkles size={16} strokeWidth={1.75} />
      </div>
      <div>
        <h1 class="title">AI Assistant</h1>
        <p class="subtitle">
          Ask about your pipeline, contacts, deals, or anything CRM-related
        </p>
      </div>
    </div>
    <Button variant="outline" size="sm">
      <Sparkles size={13} strokeWidth={1.75} />
      New chat
    </Button>
  </header>

  <!-- Messages -->
  <MessageScroller class="messages-area">
    {#each messages as msg (msg.id)}
      <div class="msg-row" data-role={msg.role}>
        {#if msg.role === 'user'}
          <Avatar name="Artem Azmiev" size="sm" class="mt-1 flex-shrink-0" />
        {:else}
          <div class="ai-avatar mt-1 flex-shrink-0">
            <Sparkles size={14} strokeWidth={1.75} />
          </div>
        {/if}

        <div class="msg-content">
          <div class="msg-meta">
            <span class="msg-name"
              >{msg.role === 'user' ? 'You' : 'Assistant'}</span
            >
            <span class="msg-time">{msg.timestamp}</span>
          </div>

          <BubbleGroup align={msg.role === 'user' ? 'end' : 'start'}>
            <Bubble
              variant={msg.isError
                ? 'destructive'
                : msg.role === 'user'
                  ? 'default'
                  : 'outline'}
              align={msg.role === 'user' ? 'end' : 'start'}
            >
              <BubbleContent>
                {#each msg.content.split('\n') as line}
                  <div>{line || ' '}</div>
                {/each}
              </BubbleContent>

              {#if msg.reactions && msg.reactions.length > 0}
                <BubbleReactions>
                  {#each msg.reactions as reaction}
                    <span class="reaction-pill">{reaction}</span>
                  {/each}
                </BubbleReactions>
              {/if}
            </Bubble>
          </BubbleGroup>

          <!-- Attachments -->
          {#if msg.attachments && msg.attachments.length > 0}
            <AttachmentGroup class="mt-2 max-w-[80%]">
              {#each msg.attachments as att}
                <Attachment class="flex-1">
                  <AttachmentMedia>
                    <FileText size={18} strokeWidth={1.75} />
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle>{att.name}</AttachmentTitle>
                    <AttachmentDescription
                      >{att.type} · {att.size}</AttachmentDescription
                    >
                  </AttachmentContent>
                  <AttachmentActions>
                    <Button variant="ghost" size="sm" class="h-7 w-7 p-0">
                      <Copy size={13} strokeWidth={1.75} />
                    </Button>
                  </AttachmentActions>
                </Attachment>
              {/each}
            </AttachmentGroup>
          {/if}

          <!-- Action buttons for assistant messages -->
          {#if msg.role === 'assistant' && !msg.isError}
            <div class="msg-actions">
              <Button
                variant="ghost"
                size="sm"
                class="h-7 px-2"
                onclick={() => addReaction(msg.id, '👍')}
              >
                <ThumbsUp size={12} strokeWidth={1.75} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                class="h-7 px-2"
                onclick={() => addReaction(msg.id, '👎')}
              >
                <ThumbsDown size={12} strokeWidth={1.75} />
              </Button>
              <Button variant="ghost" size="sm" class="h-7 px-2">
                <Copy size={12} strokeWidth={1.75} />
              </Button>
              <Button variant="ghost" size="sm" class="h-7 px-2">
                <RotateCcw size={12} strokeWidth={1.75} />
              </Button>

              <!-- Info popover -->
              <Popover>
                {#snippet trigger()}
                  <Button variant="ghost" size="sm" class="h-7 px-2"
                    ><Info size={12} strokeWidth={1.75} /></Button
                  >
                {/snippet}
                {#snippet content()}
                  <div>
                    <p class="text-xs font-semibold mb-1">
                      AI Response Details
                    </p>
                    <p class="text-xs text-muted-foreground">
                      Generated using GPT-4o-mini with CRM context. Source: 8
                      deals, 8 contacts, 5 companies.
                    </p>
                  </div>
                {/snippet}
              </Popover>
            </div>
          {/if}
        </div>
      </div>
    {/each}

    <!-- Shimmer thinking state -->
    {#if isThinking}
      <div class="msg-row" data-role="assistant">
        <div class="ai-avatar mt-1 flex-shrink-0">
          <Sparkles size={14} strokeWidth={1.75} />
        </div>
        <div class="msg-content">
          <div class="msg-meta">
            <span class="msg-name">Assistant</span>
            <span class="msg-time">thinking…</span>
          </div>
          <div class="shimmer-bubble">
            <div class="shimmer-line" style="width: 60%"></div>
            <div class="shimmer-line" style="width: 80%"></div>
            <div class="shimmer-line" style="width: 40%"></div>
          </div>
        </div>
      </div>
    {/if}
  </MessageScroller>

  <!-- Input -->
  <div class="composer">
    <div class="composer-box">
      <Button
        variant="ghost"
        size="sm"
        class="h-8 w-8 p-0"
        aria-label="Attach file"
      >
        <Paperclip size={15} strokeWidth={1.75} />
      </Button>
      <textarea
        class="composer-input"
        placeholder="Ask anything about your CRM…"
        bind:value={input}
        onkeydown={handleKeydown}
        rows="1"
      ></textarea>
      <Button
        variant="default"
        size="sm"
        class="h-8 w-8 p-0"
        onclick={sendMessage}
        disabled={!input.trim() || isThinking}
        aria-label="Send"
      >
        <Send size={15} strokeWidth={1.75} />
      </Button>
    </div>
    <p class="composer-hint">
      Press <kbd class="hint-kbd">Enter</kbd> to send ·
      <kbd class="hint-kbd">Shift+Enter</kbd> for new line
    </p>
  </div>
</div>

<style>
  .assistant-page {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .ai-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, hsl(var(--primary)), #7c5cff);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
    margin: 0;
  }

  .subtitle {
    font-size: 11px;
    color: hsl(var(--muted-foreground));
    margin: 0;
  }

  .messages-area {
    flex: 1;
    min-height: 0;
    padding: 16px;
    gap: 16px;
  }

  .msg-row {
    display: flex;
    gap: 10px;
    max-width: 100%;
  }

  .msg-row[data-role='user'] {
    flex-direction: row-reverse;
  }

  .ai-avatar {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: linear-gradient(135deg, hsl(var(--primary)), #7c5cff);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .msg-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    max-width: 75%;
  }

  .msg-row[data-role='user'] .msg-content {
    align-items: flex-end;
  }

  .msg-meta {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
  }

  .msg-row[data-role='user'] .msg-meta {
    flex-direction: row-reverse;
  }

  .msg-name {
    font-weight: 600;
    color: hsl(var(--foreground));
  }

  .msg-time {
    color: hsl(var(--muted-foreground));
  }

  .reaction-pill {
    display: inline-flex;
    align-items: center;
    padding: 1px 6px;
    background: hsl(var(--secondary));
    border-radius: 9999px;
    font-size: 11px;
  }

  .msg-actions {
    display: flex;
    gap: 1px;
    margin-top: 2px;
  }

  /* Shimmer thinking state */
  .shimmer-bubble {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 12px 14px;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 12px;
    border-top-left-radius: 4px;
    width: 300px;
  }

  .shimmer-line {
    height: 10px;
    border-radius: 4px;
    background: linear-gradient(
      90deg,
      hsl(var(--muted)) 25%,
      hsl(var(--secondary)) 50%,
      hsl(var(--muted)) 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s ease-in-out infinite;
  }

  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }

  /* Composer */
  .composer {
    padding: 12px 16px;
    border-top: 1px solid hsl(var(--border));
    flex-shrink: 0;
  }

  .composer-box {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    background: hsl(var(--card));
    border: 1px solid hsl(var(--border));
    border-radius: 10px;
    padding: 4px 6px;
    transition: border-color 90ms;
  }

  .composer-box:focus-within {
    border-color: hsl(var(--primary));
  }

  .composer-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-family: var(--font-sans);
    font-size: 13px;
    color: hsl(var(--foreground));
    resize: none;
    padding: 6px 4px;
    max-height: 120px;
  }

  .composer-input::placeholder {
    color: hsl(var(--muted-foreground));
  }

  .composer-hint {
    font-size: 10px;
    color: hsl(var(--muted-foreground));
    margin: 6px 4px 0;
    text-align: center;
  }

  .hint-kbd {
    display: inline-block;
    padding: 0 4px;
    border: 1px solid hsl(var(--border));
    border-radius: 3px;
    font-family: var(--font-mono);
    font-size: 9px;
  }

  @media (prefers-reduced-motion: reduce) {
    .shimmer-line {
      animation: none;
    }
  }
</style>
