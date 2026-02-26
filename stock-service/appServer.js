const expressLib = require('express');
const mongoLib = require('mongoose');
const allowCors = require('cors');

const serverApp = expressLib();
serverApp.use(allowCors());
serverApp.use(expressLib.json());

mongoLib.connect('mongodb://127.0.0.1:27017/stockDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("Database Connected Successfully"));

const ProductSchema = new mongoLib.Schema({
    productTitle: String,
    productGroup: String,
    stockCount: Number,
    pricePerUnit: Number,
    minimumLevel: Number,
    vendorName: String,
    updatedOn: { type: Date, default: Date.now }
});

const ProductModel = mongoLib.model("Product", ProductSchema);

// GET all products
serverApp.get('/api/products', async (request, response) => {
    const productList = await ProductModel.find();
    response.json(productList);
});

// POST add product
serverApp.post('/api/products', async (request, response) => {
    const newProduct = new ProductModel(request.body);
    await newProduct.save();
    response.json(newProduct);
});

// PUT update product
serverApp.put('/api/products/:productId', async (request, response) => {
    const updatedProduct = await ProductModel.findByIdAndUpdate(
        request.params.productId,
        request.body,
        { new: true }
    );
    response.json(updatedProduct);
});

// DELETE product
serverApp.delete('/api/products/:productId', async (request, response) => {
    await ProductModel.findByIdAndDelete(request.params.productId);
    response.json({ statusMessage: "Product Removed Successfully" });
});

serverApp.listen(6000, () => 
    console.log("Server running on http://localhost:6000")
);
