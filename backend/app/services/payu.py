import hashlib
import hmac
from decimal import Decimal
from typing import Dict
from app.core.config import get_settings

settings = get_settings()


def format_payu_amount(amount: Decimal) -> str:
    return f"{amount:.2f}"


def generate_payu_request_hash(
    txnid: str,
    amount: Decimal,
    productinfo: str,
    firstname: str,
    email: str,
    udf1: str = "",
    udf2: str = "",
    udf3: str = "",
    udf4: str = "",
    udf5: str = "",
) -> str:
    amt_str = format_payu_amount(amount)
    hash_seq = (
        f"{settings.PAYU_MERCHANT_KEY}|{txnid}|{amt_str}|{productinfo}|"
        f"{firstname}|{email}|{udf1}|{udf2}|{udf3}|{udf4}|{udf5}||||||"
        f"{settings.PAYU_MERCHANT_SALT}"
    )
    return hashlib.sha512(hash_seq.encode("utf-8")).hexdigest().lower()


def verify_payu_response_hash(payload: Dict[str, str]) -> bool:
    received_hash = (payload.get("hash") or "").lower()
    if not received_hash:
        return False

    status = payload.get("status", "")
    txnid = payload.get("txnid", "")
    amount = payload.get("amount", "")
    productinfo = payload.get("productinfo", "")
    firstname = payload.get("firstname", "")
    email = payload.get("email", "")
    udf1 = payload.get("udf1", "")
    udf2 = payload.get("udf2", "")
    udf3 = payload.get("udf3", "")
    udf4 = payload.get("udf4", "")
    udf5 = payload.get("udf5", "")
    additional_charges = payload.get("additionalCharges", "")

    base = (
        f"{settings.PAYU_MERCHANT_SALT}|{status}||||||"
        f"{udf5}|{udf4}|{udf3}|{udf2}|{udf1}|{email}|{firstname}|"
        f"{productinfo}|{amount}|{txnid}|{settings.PAYU_MERCHANT_KEY}"
    )
    if additional_charges:
        base = f"{additional_charges}|{base}"

    expected = hashlib.sha512(base.encode("utf-8")).hexdigest().lower()
    return hmac.compare_digest(expected, received_hash)


def build_payu_checkout_params(
    order_number: str,
    txnid: str,
    amount: Decimal,
    productinfo: str,
    firstname: str,
    email: str,
    phone: str,
) -> dict:
    amt_str = format_payu_amount(amount)
    hash_val = generate_payu_request_hash(
        txnid=txnid,
        amount=amount,
        productinfo=productinfo,
        firstname=firstname,
        email=email,
        udf1=order_number,
    )
    surl = f"{settings.BACKEND_URL}/api/v1/payments/payu/callback"
    furl = f"{settings.BACKEND_URL}/api/v1/payments/payu/callback"

    action_url = (
        f"{settings.FRONTEND_URL}/checkout/payu-simulator"
        if settings.PAYU_MODE == "simulator"
        else settings.PAYU_BASE_URL
    )

    return {
        "mode": settings.PAYU_MODE,
        "action_url": action_url,
        "params": {
            "key": settings.PAYU_MERCHANT_KEY,
            "txnid": txnid,
            "amount": amt_str,
            "productinfo": productinfo,
            "firstname": firstname,
            "email": email,
            "phone": phone,
            "udf1": order_number,
            "surl": surl,
            "furl": furl,
            "hash": hash_val,
        },
    }
