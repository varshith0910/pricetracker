from pydantic import BaseModel, Field


class ProductRequest(BaseModel):
    url: str
    target_price: float = Field(gt=0)


class TargetPriceRequest(BaseModel):
    target_price: float = Field(gt=0)


