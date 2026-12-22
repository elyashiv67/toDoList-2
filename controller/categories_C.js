const { getAll, add, deleteC, getById, PatchCategory , countTasksForCategory} = require('../model/categories_M.js');

async function getAllCategories(req, res) {
    try {
        let user_id = req.user.id;
        let categories = await getAll(user_id);
        // an empty list is a valid answer, not an error
        res.status(200).json(categories);
    } catch (err) {
        res.status(500).json({ message: "server error" });
    }
}

async function getCategory(req, res) {
    try {
        let user_id = req.user.id;
        let category = await getById(req.id, user_id);
        if (!category) {
            return res.status(404).json({ message: 'no category found' });
        }
        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: "server error" });
    }
}

async function addCategory(req, res) {
    try {
        let user_id = req.user.id;
        let categoryName = req.name;
        let category = await add(categoryName, user_id);
        if (!category) {
            return res.status(400).json({ message: 'category not added' });
        }
        res.status(200).json({ message: 'ok' });
    } catch (error) {
        res.status(500).json({ message: "server error" });
    }
}

async function deleteCategory(req, res) {
    try {
        let deleted = await deleteC(req.id, req.user.id);
        if (!deleted) {
            return res.status(404).json({ message: 'no category found' });
        }
        res.status(200).json({ message: 'deleted' });
    } catch (error) {
        res.status(500).json({ message: "server error" });
    }
}

async function editCategory(req, res) {
    try {
        let categoryId = req.params.id;
        let categoryName = req.name;
        let user_id = req.user.id;
        let category = await PatchCategory(categoryId, user_id, categoryName);
        if (!category) {
            return res.status(404).json({ message: 'no category found' });
        }
        res.status(200).json({ message: 'updated' });
    } catch (err) {
        res.status(500).json({ message: "server error" });
    }
}

async function getCategoryTaskCount(req, res) {
    try {
        let taskCount = await countTasksForCategory(req.id, req.user.id);
        res.status(200).json({ taskCount: taskCount });
    } catch (err) {
        res.status(500).json({ message: "server error" });
    }
}

module.exports = {
    getAllCategories,
    addCategory,
    deleteCategory,
    getCategory,
    editCategory,
    getCategoryTaskCount
}
