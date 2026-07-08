#LoginRequest — defines what the login API expects: an email (validated as a real email format) and a password.
#TokenResponse — defines what we send back after successful login: the token itself, and a type (bearer is the standard convention for JWT).


from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token:str
    token_type:str="bearer"
