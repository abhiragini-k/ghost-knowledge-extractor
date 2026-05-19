from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime

class SlackMessage(BaseModel):
    user: str
    text: str
    timestamp: str
    reactions: List[str] = []
    reply_count: int = 0

class SlackThread(BaseModel):
    thread_id: str
    channel_id: str
    channel_name: str
    parent_message: SlackMessage
    replies: List[SlackMessage] = []
    participant_count: int = 0
    started_at: datetime
    last_activity_at: datetime
    permalink: str

    @property
    def full_text(self) -> str:
        texts = [f"{self.parent_message.user}: {self.parent_message.text}"]
        for reply in self.replies:
            texts.append(f"{reply.user}: {reply.text}")
        return "\n".join(texts)

    @property
    def message_count(self) -> int:
        return 1 + len(self.replies)
