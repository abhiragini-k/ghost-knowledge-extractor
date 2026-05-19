import json
import asyncio
from typing import List, Optional
from datetime import datetime
from backend.models.thread import SlackThread, SlackMessage

class SlackSimulator:
    def __init__(self, file_path: str):
        self.file_path = file_path
        self.threads: List[SlackThread] = []
        self._load_threads()
        self.current_index = 0

    def _load_threads(self):
        with open(self.file_path, "r") as f:
            data = json.load(f)
            for item in data:
                # Convert string timestamps to datetime objects
                item["started_at"] = datetime.fromisoformat(item["started_at"].replace("Z", "+00:00"))
                item["last_activity_at"] = datetime.fromisoformat(item["last_activity_at"].replace("Z", "+00:00"))
                
                # Construct SlackMessage objects
                item["parent_message"] = SlackMessage(**item["parent_message"])
                item["replies"] = [SlackMessage(**r) for r in item["replies"]]
                
                self.threads.append(SlackThread(**item))

    async def get_next_thread(self) -> Optional[SlackThread]:
        if self.current_index < len(self.threads):
            thread = self.threads[self.current_index]
            self.current_index += 1
            return thread
        return None

    async def run_continuous(self, callback, interval_sec: int = 5):
        while self.current_index < len(self.threads):
            thread = await self.get_next_thread()
            if thread:
                await callback(thread)
            await asyncio.sleep(interval_sec)
