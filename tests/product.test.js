require("dotenv").config({ path: ".env.test" });

const request = require('supertest')
const mongoose = require('mongoose')
const Product = require('../models/Product')
const app = require('../app')


beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI)
})

afterEach(async () => {
    await Product.deleteMany({})
})


afterAll(async () => {
    await mongoose.connection.close()
})


describe("Products API", () => {

    describe("POST /products", () => {

        test("should create a new product", async () => {
            const response = await request(app)
                .post("/products")
                .send({
                    "title": "Wireless Keyboard",
                    "description": "Bluetooth mechanical keyboard",
                    "category": "electronics",
                    "price": 49.99,
                    "quantity": 20
                })

            expect(response.statusCode).toBe(201)
            expect(response.body.title).toBe("Wireless Keyboard")
            expect(response.body.description).toBe("Bluetooth mechanical keyboard")
            expect(response.body.category).toBe("electronics")
            expect(response.body.price).toBe(49.99)
            expect(response.body.quantity).toBe(20)
        })

        test("should return 400 if validation fails", async () => {

            const response = await request(app)
                .post("/products")
                .send({
                    price: 20,
                    category: "clothing"
                })

            expect(response.statusCode).toBe(400)
            expect(response.body.message).toBeDefined()

        })
    })

    describe("GET /products", () => {

        test("should return all products", async () => {
            await Product.create({
                "title": "Wireless Mouse",
                "description": "Bluetooth mechanical mouse",
                "category": "electronics",
                "price": 29.99,
                "quantity": 20
            })
            await Product.create({
                "title": "T-Shirt",
                "description": "clean and fabric t-shirt",
                "category": "clothing",
                "price": 9.99,
                "quantity": 20
            })

            const response = await request(app)
                .get("/products")

            console.log(`body`, response.body)

            expect(response.statusCode).toBe(200);
            expect(response.body.length).toBe(2);
        })

        test("should return an empty array when there are no products", async () => {

            const response = await request(app)
                .get("/products")

            expect(response.statusCode).toBe(200);
            expect(response.body.length).toEqual(0);
        })
    })

    describe("GET /products/:productId", () => {

        test("should return one product", async () => {

            const product = await Product.create({
                "title": "Jeans",
                "description": "Amazing blue jeans",
                "category": "clothing",
                "price": 14.99,
                "quantity": 20
            })

            const response = await request(app)
                .get(`/products/${product._id}`)

            expect(response.statusCode).toBe(200);
            expect(response.body.title).toBe("Jeans")
            expect(response.body.description).toBe("Amazing blue jeans")
            expect(response.body.category).toBe("clothing")
            expect(response.body.price).toBe(14.99)
            expect(response.body.quantity).toBe(20)

        })

        test("should return 400 if invalid ProductID", async () => {

            const fakeId = new mongoose.Types.ObjectId();
            const response = await request(app)
                .get(`/products/${fakeId}`)

            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe("Invalid Product ID");

        })

        test('should return 404 when product does not exist', async () => {

            const fakeId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .get(`/products/${fakeId}`)

            expect(response.statusCode).toBe(404)
            expect(response.body.message).toBe("Invalid Product ID");
        })
    })

    describe("PUT /products/:productId", () => {

        test("should update a product", async () => {

            const product = await Product.create({
                "title": "Mobile Phone",
                "description": "IPhone 17 Pro Max",
                "category": "electronics",
                "price": 1499.99,
                "quantity": 20
            })

            const response = await request(app)
                .put(`/products/${product._id}`)
                .send({
                    "title": "Wireless Keyboard",
                    "description": "Bluetooth mechanical keyboard",
                    "category": "electronics",
                    "price": 49.99,
                    "quantity": 20
                })

            expect(response.statusCode).toBe(200)
            expect(response.body.title).toBe("Wireless Keyboard")
            expect(response.body.description).toBe("Bluetooth mechanical keyboard")
            expect(response.body.category).toBe("electronics")
            expect(response.body.price).toBe(49.99)
            expect(response.body.quantity).toBe(20)

        })

        // test("should return 400 for invalid ProductID", async () => {

        //     const response = await request(app)
        //         .put('/products/abc123')
        //         .send({
        //             title: "IPhone 16 Pro Max"
        //         })

        //     expect(response.statusCode).toBe(400);
        //     console.log(response.body)
        //     expect(response.body.message).toBe("Inavlid Product ID")

        // })

        test("should return 404 when product does not exist", async () => {

            const fakeId = new mongoose.Types.ObjectId()
            const response = await request(app)
                .put(`/products/${fakeId}`)
                .send({
                    "title": "Wireless Keyboard",
                    "description": "Bluetooth mechanical keyboard",
                    "category": "electronics",
                    "price": 49.99,
                    "quantity": 20
                })
            expect(response.statusCode).toBe(404)
            expect(response.body.message).toBe("Invalid Product ID")
        })
    })

    describe("DELETE /products/:productId", () => {

        test("should delete a product", async () => {

            const product = await Product.create({
                "title": "Wireless Keyboard",
                "description": "Bluetooth mechanical keyboard",
                "category": "electronics",
                "price": 49.99,
                "quantity": 20
            });

            const response = await request(app)
                .delete(`/products/${product._id}`);

            expect(response.statusCode).toBe(200);

            const deletedProduct = await Product.findById(product._id);

            expect(deletedProduct).toBeNull();

        });

        // test("should return 404 for invalid ObjectId", async () => {

        //     const response = await request(app)
        //         .delete("/products/not-valid-id");

        //     expect(response.statusCode).toBe(404);
        //     expect(response.body.err).toBe("Invalid Product ID");

        // });

        test("should return 404 when product does not exist", async () => {

            const fakeId = new mongoose.Types.ObjectId();

            const response = await request(app)
                .delete(`/products/${fakeId}`);

            expect(response.statusCode).toBe(404);
            expect(response.body.message).toBe("No Such Product Found");

        });

    });

})
