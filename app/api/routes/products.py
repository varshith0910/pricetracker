from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import (
    get_current_user, get_product_tracking_or_404,
    get_user_tracking_or_404, serialize_tracking,
)
from app.database.database import get_db
from app.database.models import PriceHistory, Product, Tracking, User
from app.schemas.products import ProductRequest, TargetPriceRequest
from app.services.products import AlreadyTrackingError, ProductExtractionError, track_product
from app.services.price_checker import check_all_products, check_product

router = APIRouter()


@router.post("/products")
def add_product(request: ProductRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    try:
        tracking = track_product(db, user.id, request.url, request.target_price)
    except ProductExtractionError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except AlreadyTrackingError as exc:
        raise HTTPException(status_code=409, detail="You are already tracking this product") from exc
    return {"message": "Product is now being tracked", "product": serialize_tracking(tracking, db)}


@router.get("/products")
@router.get("/trackings")
def get_products(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    trackings = db.query(Tracking).options(joinedload(Tracking.product)).filter(Tracking.user_id == user.id).all()
    return [serialize_tracking(tracking, db) for tracking in trackings]


@router.get("/products/{product_id}")
def get_product(product_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return serialize_tracking(get_product_tracking_or_404(product_id, user, db), db)


@router.get("/trackings/{tracking_id}")
def get_tracking(tracking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return serialize_tracking(get_user_tracking_or_404(tracking_id, user, db), db)


@router.get("/products/{product_id}/history")
def get_price_history(product_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    get_product_tracking_or_404(product_id, user, db)
    history = db.query(PriceHistory).filter(PriceHistory.product_id == product_id).order_by(PriceHistory.checked_at.asc()).all()
    return [{"price": float(item.price), "checked_at": item.checked_at} for item in history]


@router.post("/products/{product_id}/check")
def manually_check_product(product_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    get_product_tracking_or_404(product_id, user, db)
    check_product(product_id)
    return {"message": "Price check completed"}


@router.post("/products/check")
def check_products_now(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    product_ids = [row[0] for row in db.query(Tracking.product_id).filter(Tracking.user_id == user.id).all()]
    check_all_products(product_ids)
    return {"message": "Price check completed"}


@router.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(get_product_tracking_or_404(product_id, user, db))
    db.commit()
    return {"message": "Product tracking removed"}


@router.delete("/trackings/{tracking_id}")
def delete_tracking(tracking_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(get_user_tracking_or_404(tracking_id, user, db))
    db.commit()
    return {"message": "Product tracking removed"}


@router.put("/products/{product_id}/target")
def update_target_price(product_id: int, request: TargetPriceRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    tracking = get_product_tracking_or_404(product_id, user, db)
    tracking.target_price, tracking.alert_sent = request.target_price, False
    db.commit()
    return {"message": "Target price updated", "target_price": tracking.target_price}


@router.put("/trackings/{tracking_id}/target")
def update_tracking_target(tracking_id: int, request: TargetPriceRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    tracking = get_user_tracking_or_404(tracking_id, user, db)
    tracking.target_price, tracking.alert_sent = request.target_price, False
    db.commit()
    return {"message": "Target price updated", "target_price": tracking.target_price}


