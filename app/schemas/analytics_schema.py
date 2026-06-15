from pydantic import BaseModel


class DashboardStatsSchema(BaseModel):

    total_users: int
    total_products: int
    total_orders: int
    total_revenue: float


class ProductSalesSchema(BaseModel):

    product_name: str
    total_quantity: int
