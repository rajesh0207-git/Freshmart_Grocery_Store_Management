from pydantic import BaseModel
from pydantic import EmailStr
from typing import Optional


class RegisterSchema(BaseModel):

    username: str
    email: EmailStr
    password: str
    role: Optional[str] = "CUSTOMER"


class LoginSchema(BaseModel):

    email: EmailStr
    password: str


class UserResponseSchema(BaseModel):

    id: int
    username: str
    email: str
    role: str

    class Config:
        from_attributes = True


class TokenResponseSchema(BaseModel):

    access_token: str
    token_type: str
    user: UserResponseSchema
