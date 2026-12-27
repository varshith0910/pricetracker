from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session, joinedload

from app.database.database import get_db
from app.database.models import PriceHistory, Tracking, User


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    user_id = request.session.get("user_id")
    if not user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    user = db.get(User, user_id)
    if not user:
        request.session.clear()
        raise HTTPException(status_code=401, detail="Authentication required")
    return user


def get_user_tracking_or_404(tracking_id: int, user: User, db: Session) -> Tracking:
    tracking = (db.query(Tracking).options(joinedload(Tracking.product))
                .filter(Tracking.id == tracking_id, Tracking.user_id == user.id).first())
    if not tracking:
        raise HTTPException(status_code=404, detail="Tracking record not found")
    return tracking


def get_product_tracking_or_404(product_id: int, user: User, db: Session) -> Tracking:
    tracking = (db.query(Tracking).options(joinedload(Tracking.product))
                .filter(Tracking.product_id == product_id, Tracking.user_id == user.id).first())
    if not tracking:
        raise HTTPException(status_code=404, detail="Product not found")
    return tracking


def serialize_tracking(tracking: Tracking, db: Session) -> dict:
    product = tracking.product
    latest_price = (db.query(PriceHistory).filter(PriceHistory.product_id == product.id)
                    .order_by(PriceHistory.checked_at.desc()).first())
    return {"tracking_id": tracking.id, "id": product.id, "url": product.url,
            "title": product.title, "image_url": product.image_url,
            "price": float(latest_price.price) if latest_price else None,
            "target_price": float(tracking.target_price), "alert_sent": tracking.alert_sent}


