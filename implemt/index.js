import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = 'mongodb+srv://amoghtalawar1:amogh123@cluster0.19euc5y.mongodb.net/study_tracker?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected to study_tracker database'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Updated Schema to match Frontend Subject interface with student fields
const SubjectSchema = new mongoose.Schema({
    subject_name: { type: String, required: true },
    exam_date: { type: String, required: true },
    syllabus_status: {
        type: String,
        enum: ['not_started', 'in_progress', 'completed'],
        default: 'not_started'
    },
    planned_hours: { type: Number, default: 0 },
    completed_hours: { type: Number, default: 0 },
    student_id: { type: String, required: true },
    student_name: { type: String, required: true }
}, {
    timestamps: true,
    toJSON: {
        transform: (doc, ret) => {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

const Subject = mongoose.model('Subject', SubjectSchema);

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running' });
});

// GET all subjects
app.get('/api/subjects', async (req, res) => {
    try {
        const subjects = await Subject.find().sort({ exam_date: 1 });
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST new subject
app.post('/api/subjects', async (req, res) => {
    try {
        const subject = new Subject(req.body);
        await subject.save();
        res.status(201).json(subject);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// UPDATE subject
app.put('/api/subjects/:id', async (req, res) => {
    try {
        const subject = await Subject.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!subject) return res.status(404).json({ message: 'Subject not found' });
        res.json(subject);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE subject
app.delete('/api/subjects/:id', async (req, res) => {
    try {
        const subject = await Subject.findByIdAndDelete(req.params.id);
        if (!subject) return res.status(404).json({ message: 'Subject not found' });
        res.json({ message: 'Subject deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
