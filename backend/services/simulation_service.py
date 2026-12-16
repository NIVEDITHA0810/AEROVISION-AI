
from datetime import datetime
from threading import Lock

BUS_IDS = [
    "BUS_001",
    "BUS_002",
    "BUS_003",
    "BUS_004"
]


class SimulationService:

    def __init__(self):
        self.status = "stopped"
        self.lock = Lock()

    def start(self):
        with self.lock:
            self.status = "running"

        return self.get_status()

    def pause(self):
        with self.lock:
            self.status = "paused"

        return self.get_status()

    def reset(self):
        with self.lock:
            self.status = "stopped"

        return self.get_status()

    def get_status(self):
        with self.lock:
            return {
                "status": self.status,
                "bus_ids": BUS_IDS,
                "study_area": "Koramangala",
                "last_updated": datetime.now().isoformat(),
                "data_type": "simulated"
            }


simulation = SimulationService()
