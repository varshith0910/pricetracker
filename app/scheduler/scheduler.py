from apscheduler.schedulers.background import BackgroundScheduler

from app.services.price_checker import check_all_products

scheduler = BackgroundScheduler()


def start_scheduler():
    if scheduler.running:
        return
    scheduler.add_job(
        check_all_products,
        "interval",
        hours=6,
        id="price_checker",
        replace_existing=True,
    )
    scheduler.start()


def stop_scheduler():
    if scheduler.running:
        scheduler.shutdown()
