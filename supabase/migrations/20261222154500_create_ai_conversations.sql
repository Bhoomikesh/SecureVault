
-- ==========================================
-- SecureVault: Persistent AI Conversation History
-- ==========================================

-- 1. Conversations table
CREATE TABLE public.ai_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL DEFAULT 'New conversation',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Messages table
CREATE TABLE public.ai_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    conversation_id UUID NOT NULL
        REFERENCES public.ai_conversations(id)
        ON DELETE CASCADE,

    role TEXT NOT NULL
        CHECK (role IN ('user', 'assistant')),

    content TEXT NOT NULL
        CHECK (
            length(trim(content)) > 0
            AND length(content) <= 30000
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Indexes for faster queries
CREATE INDEX idx_ai_conversations_user_id
ON public.ai_conversations(user_id);

CREATE INDEX idx_ai_conversations_updated_at
ON public.ai_conversations(updated_at DESC);

CREATE INDEX idx_ai_messages_conversation_id
ON public.ai_messages(conversation_id);

CREATE INDEX idx_ai_messages_created_at
ON public.ai_messages(created_at);

-- 4. Enable Row Level Security
ALTER TABLE public.ai_conversations
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.ai_messages
ENABLE ROW LEVEL SECURITY;

-- 5. Conversation security policies

CREATE POLICY "Users can view their own conversations"
ON public.ai_conversations
FOR SELECT
TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can create their own conversations"
ON public.ai_conversations
FOR INSERT
TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update their own conversations"
ON public.ai_conversations
FOR UPDATE
TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can delete their own conversations"
ON public.ai_conversations
FOR DELETE
TO authenticated
USING (user_id = (SELECT auth.uid()));

-- 6. Message security policies

CREATE POLICY "Users can view messages in their conversations"
ON public.ai_messages
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.ai_conversations
        WHERE ai_conversations.id = ai_messages.conversation_id
        AND ai_conversations.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can add messages to their conversations"
ON public.ai_messages
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.ai_conversations
        WHERE ai_conversations.id = ai_messages.conversation_id
        AND ai_conversations.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can delete messages in their conversations"
ON public.ai_messages
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.ai_conversations
        WHERE ai_conversations.id = ai_messages.conversation_id
        AND ai_conversations.user_id = (SELECT auth.uid())
    )
);

-- 7. Grant access to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.ai_conversations
TO authenticated;

GRANT SELECT, INSERT, DELETE
ON public.ai_messages
TO authenticated;
