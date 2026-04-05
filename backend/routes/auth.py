from fastapi import APIRouter, HTTPException
from auth_core import verify_password, create_token

router = APIRouter(prefix="/api", tags=["Auth"])

# TEMPORÁRIO
USERS = {
    "assinante1": "$2b$12$7TE1mjL.424m2OjXrdZ3QOt9Qe/spRxxTKrgsm4cqOszBqpP8A4nW"
}

@router.post("/login")
def login(data: dict):
    user = data.get("user")
    password = data.get("password")

    if user not in USERS or not verify_password(password, USERS[user]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

    return {"token": create_token(user)}

