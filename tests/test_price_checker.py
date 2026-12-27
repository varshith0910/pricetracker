import unittest
from unittest.mock import patch

from app.services import price_checker


class PriceCheckerTests(unittest.TestCase):
    def test_empty_selection_does_not_check_products(self):
        with patch.object(price_checker, "SessionLocal") as session_factory, \
             patch.object(price_checker, "check_product") as check:
            session = session_factory.return_value
            session.query.return_value.filter.return_value.all.return_value = []
            price_checker.check_all_products([])
            check.assert_not_called()
            session.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
