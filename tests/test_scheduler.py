import unittest
from unittest.mock import patch

from app.scheduler import scheduler as module


class SchedulerTests(unittest.TestCase):
    def test_start_is_idempotent_and_uses_six_hours(self):
        with patch.object(module, "scheduler") as scheduler:
            scheduler.running = False
            scheduler.start.side_effect = lambda: setattr(scheduler, "running", True)
            module.start_scheduler()
            module.start_scheduler()
            scheduler.add_job.assert_called_once_with(
                module.check_all_products, "interval", hours=6,
                id="price_checker", replace_existing=True,
            )
            scheduler.start.assert_called_once()

    def test_stop_only_when_running(self):
        with patch.object(module, "scheduler") as scheduler:
            scheduler.running = False
            module.stop_scheduler()
            scheduler.shutdown.assert_not_called()
            scheduler.running = True
            module.stop_scheduler()
            scheduler.shutdown.assert_called_once()


if __name__ == "__main__":
    unittest.main()
