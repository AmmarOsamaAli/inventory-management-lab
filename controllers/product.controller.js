const router = require('express').Router()
const Product = require('../models/Product')


router.get('/', async (req, res) => {
    try {
        const allProducts = await Product.find()
        if (!allProducts) {
            res.status(404).json({ message: "No Products Found" })
        }
        res.status(200).json(allProducts)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

router.post('/', async (req, res) => {
    try {
        const { title, description, category, price, quantity } = req.body
        const createdProduct = await Product.create({
            title, description, category, price, quantity
        })
        res.status(201).json(createdProduct)

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message })
        }
        res.status(500).json({ message: error.message })
    }
})

router.get('/:productId', async (req, res) => {
    try {
        const foundProduct = await Product.findById(req.params.productId)
        if (!foundProduct) {
            return res.status(404).json({ message: "Invalid Product ID" })
        }
        res.status(200).json(foundProduct)
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
})

router.put('/:productId', async (req, res) => {
    try {
        const { title, description, category, price, quantity } = req.body
        const updatedProduct = await Product.findByIdAndUpdate(req.params.productId, {
            title, description, category, price, quantity
        }, { new: true })
        if (!updatedProduct) {
            return res.status(404).json({ message: "Invalid Product ID" })
        }
        res.status(200).json(updatedProduct)
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message })
        }
        return res.status(500).json({ message: error.message })
    }
})

router.delete('/:productId', async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.productId)
        if (!deletedProduct) {
            return res.status(404).json({ message: "No Such Product Found" })
        }
        res.status(200).json(deletedProduct)
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
})


module.exports = router