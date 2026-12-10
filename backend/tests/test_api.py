import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_health_and_demos_registry(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    demos = client.get("/api/v1/demos")
    assert demos.status_code == 200
    ids = [d["id"] for d in demos.json()]
    assert set(ids) == {"lux1", "pop1", "kinetic1", "heritage1", "futuristic1"}


def test_multi_demo_catalog_isolation(client: TestClient):
    lux_prods = client.get("/api/v1/products", headers={"X-Demo-Id": "lux1"}).json()
    pop_prods = client.get("/api/v1/products", headers={"X-Demo-Id": "pop1"}).json()
    min_prods = client.get("/api/v1/products", headers={"X-Demo-Id": "kinetic1"}).json()
    bot_prods = client.get("/api/v1/products", headers={"X-Demo-Id": "heritage1"}).json()
    fut_prods = client.get("/api/v1/products", headers={"X-Demo-Id": "futuristic1"}).json()

    assert len(lux_prods) >= 5
    assert len(pop_prods) >= 5
    assert len(min_prods) >= 5
    assert len(bot_prods) >= 5
    assert len(fut_prods) >= 5

    for p in lux_prods + pop_prods + min_prods + bot_prods + fut_prods:
        assert len(p["images"]) == 4

    assert lux_prods[0]["slug"] != pop_prods[0]["slug"]
    assert pop_prods[0]["slug"] != min_prods[0]["slug"]

    # Query param alias ?demo=minimal resolves to kinetic1
    alias_prods = client.get("/api/v1/products?demo=minimal").json()
    assert alias_prods[0]["slug"] == min_prods[0]["slug"]


def test_auth_and_admin_rbac(client: TestClient):
    cust = client.post(
        "/api/v1/auth/login",
        json={"email": "sophie@phanore.com", "password": "PhanoreClient2026!"},
    )
    assert cust.status_code == 200
    cust_token = cust.json()["access_token"]

    forbidden = client.get(
        "/api/v1/admin/overview",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert forbidden.status_code == 403

    adm = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@phanore.com", "password": "PhanoreAdmin2026!"},
    )
    assert adm.status_code == 200
    adm_token = adm.json()["access_token"]

    for demo_id in ("lux1", "pop1", "kinetic1"):
        ok = client.get(
            "/api/v1/admin/overview",
            headers={"Authorization": f"Bearer {adm_token}", "X-Demo-Id": demo_id},
        )
        assert ok.status_code == 200
        assert ok.json()["demo_id"] == demo_id
        assert ok.json()["total_products"] >= 5


def test_checkout_and_payu_simulator_across_demos(client: TestClient):
    prods = client.get("/api/v1/products", headers={"X-Demo-Id": "pop1"}).json()
    target = prods[0]
    variant_id = target["variants"][0]["id"] if target["variants"] else None

    init_res = client.post(
        "/api/v1/checkout/init",
        headers={"X-Demo-Id": "pop1"},
        json={
            "customer_email": "popbuyer@phanore.com",
            "customer_name": "Claire Dubois",
            "customer_phone": "+91 99000 11223",
            "shipping_address": {
                "recipient_name": "Claire Dubois",
                "phone": "+91 99000 11223",
                "line1": "22 Rue Royale",
                "city": "Mumbai",
                "state": "Maharashtra",
                "postal_code": "400001",
                "country": "India",
            },
            "items": [
                {
                    "product_id": target["id"],
                    "variant_id": variant_id,
                    "quantity": 1,
                }
            ],
            "promo_code": "POP20",
        },
    )
    assert init_res.status_code == 201
    payload = init_res.json()
    assert payload["order"]["order_number"].startswith("POP-")
    txnid = payload["params"]["txnid"]
    order_number = payload["order"]["order_number"]

    sim_res = client.post(
        "/api/v1/payments/payu/simulate",
        json={"txnid": txnid, "outcome": "success"},
    )
    assert sim_res.status_code == 200
    assert sim_res.json()["payment_status"] == "paid"

    order_res = client.get(f"/api/v1/orders/{order_number}")
    assert order_res.status_code == 200
    assert order_res.json()["status"] == "paid"
    assert order_res.json()["payments"][0]["hash_verified"] is True
