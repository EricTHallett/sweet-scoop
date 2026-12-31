def auth(client, make_user, name="alice"):
	return make_user(name)

def test_cart_starts_empty(client, make_user):
	headers = make_user()
	body = client.get("/cart", headers=headers).get_json()
	assert body["success"]
	assert body["cart"] == []

def test_add_to_cart(client, make_user):
	headers = make_user()
	res = client.post("/cart", json={"flavorId": 1}, headers=headers)
	cart = res.get_json()["cart"]
	assert len(cart) == 1
	assert cart[0]["flavorId"] == 1
	assert cart[0]["quantity"] == 1

def test_add_same_flavor_twice_is_rejected(client, make_user):
	headers = make_user()
	client.post("/cart", json={"flavorId": 1}, headers=headers)
	res = client.post("/cart", json={"flavorId": 1}, headers=headers)
	assert res.status_code == 400

def test_add_unknown_flavor_is_404(client, make_user):
	headers = make_user()
	res = client.post("/cart", json={"flavorId": 999}, headers=headers)
	assert res.status_code == 404

def test_update_quantity(client, make_user):
	headers = make_user()
	client.post("/cart", json={"flavorId": 1}, headers=headers)
	res = client.put("/cart", json={"flavorId": 1, "quantity": 3}, headers=headers)
	assert res.get_json()["cart"][0]["quantity"] == 3

def test_quantity_below_one_is_rejected(client, make_user):
	headers = make_user()
	client.post("/cart", json={"flavorId": 1}, headers=headers)
	res = client.put("/cart", json={"flavorId": 1, "quantity": 0}, headers=headers)
	assert res.status_code == 400

def test_remove_from_cart(client, make_user):
	headers = make_user()
	client.post("/cart", json={"flavorId": 1}, headers=headers)
	res = client.delete("/cart", json={"flavorId": 1}, headers=headers)
	assert res.get_json()["cart"] == []

def test_empty_cart_cannot_be_orderd(client, make_user):
	headers = make_user()
	res = client.post("/orders", headers=headers)
	assert res.status_code == 400

def test_place_order_computes_total_and_clears_cart(client, make_user):
	headers = make_user()
	client.post("/cart", json={"flavorId": 1}, headers=headers)
	client.put("/cart", json={"flavorId": 1, "quantity": 2}, headers=headers)
	client.post("/cart", json={"flavorId": 2}, headers=headers)
	
	res = client.post("/orders", headers=headers)
	assert res.get_json()["success"] is True

	assert client.get("/cart", headers=headers).get_json()["cart"] == []
	orders = client.get("/orders", headers=headers).get_json()["orders"]
	assert len(orders) == 1
	assert orders[0]["total"] == 15.47

# Security tests

def test_users_cannot_see_each_others_carts(client, make_user):
	alice = make_user("alice")
	bob = make_user("bob")
	client.post("/cart", json={"flavorId": 1}, headers=alice)
	assert client.get("/cart", headers=bob).get_json()["cart"] == []

def test_users_cannot_see_each_others_orders(client, make_user):
	alice = make_user("alice")
	bob = make_user("bob")
	client.post("/cart", json={"flavorId": 1}, headers=alice)
	client.post("/orders", headers=alice)
	assert client.get("/orders", headers=bob).get_json()["orders"] == []

def test_user_id_in_request_is_ignored(client, make_user):
	"""Old attack: claim to be another use. Server must regard token only."""
	alice = make_user("alice")
	bob = make_user("bob")
	client.post("/cart", json={"flavorId": 1}, headers=alice)
	
	res = client.get("/cart?userId=1", headers=bob)
	assert res.get_json()["cart"] == []

	res = client.post("/cart", json={"flavorId": 2, "userId": 1}, headers=bob)
	assert [i["flavorId"] for i in res.get_json()["cart"]] == [2]
	assert [i["flavorId"] for i in client.get("/cart", headers=alice).get_json()["cart"]] == [1]


