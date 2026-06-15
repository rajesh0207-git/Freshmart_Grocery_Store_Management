from pydantic import BaseModel
from pydantic import Field


class CategoryCreateSchema(BaseModel):

    category_name: str = Field(
        min_length=2,
        max_length=100
    )


class CategoryResponseSchema(BaseModel):

    id: int
    category_name: str

    class Config:
        from_attributes = True
