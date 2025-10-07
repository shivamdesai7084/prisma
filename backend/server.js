
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const cors = require('cors');

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Get all contacts
app.get('/contacts', async (req, res) => {
    try {
        const contacts = await prisma.contact.findMany({
            orderBy: {
                createdAt: 'desc'
            }
        });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: 'Database query failed' });
    }
});

// Create a new contact
app.post('/contacts', async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        if (!name || !email || !phone) {
            return res.status(400).json({ error: 'Name, email, and phone are required.' });
        }
        const newContact = await prisma.contact.create({
            data: { name, email, phone },
        });
        res.status(201).json(newContact);
    } catch (error) {
        if (error.code === 'P2002') { // Unique constraint failed
             return res.status(409).json({ error: 'Email already exists.' });
        }
        res.status(500).json({ error: 'Failed to create contact' });
    }
});

// Update a contact
app.put('/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone } = req.body;
        const updatedContact = await prisma.contact.update({
            where: { id: parseInt(id) },
            data: { name, email, phone },
        });
        res.json(updatedContact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update contact' });
    }
});

// Delete a contact
app.delete('/contacts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.contact.delete({
            where: { id: parseInt(id) },
        });
        res.status(204).send(); // No content
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
