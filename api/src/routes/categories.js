const express = require('express');

const Category = require('../models/category');
const { requireHousehold } = require('../middleware/auth');
const serialize = require('../serialize');

const MAX_CATEGORIES = 100;
const asString = (value) => (typeof value === 'string' ? value : undefined);

function categoryRoutes() {
    const router = express.Router();
    router.use(requireHousehold);

    router.get('/', async (req, res) => {
        const categories = await Category.find({ household: req.household._id }).sort({ createdAt: 1 });
        res.json(categories.map(serialize.category));
    });

    router.post('/', async (req, res) => {
        if ((await Category.countDocuments({ household: req.household._id })) >= MAX_CATEGORIES) {
            return res.status(422).json([`A household can have up to ${MAX_CATEGORIES} categories.`]);
        }
        const category = await Category.create({
            household: req.household._id,
            name: asString(req.body.name),
            createdBy: req.userId,
        });
        return res.status(201).json(serialize.category(category));
    });

    router.patch('/:id', async (req, res) => {
        const category = await Category.findOne({ _id: req.params.id, household: req.household._id });
        if (!category) return res.status(404).json({ message: 'Category not found.' });
        category.name = asString(req.body.name);
        await category.save();
        return res.json(serialize.category(category));
    });

    router.delete('/:id', async (req, res) => {
        const result = await Category.deleteOne({ _id: req.params.id, household: req.household._id });
        if (!result.deletedCount) return res.status(404).json({ message: 'Category not found.' });
        return res.status(204).end();
    });

    return router;
}

module.exports = categoryRoutes;
