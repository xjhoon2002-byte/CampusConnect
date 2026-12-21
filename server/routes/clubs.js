import { Router } from 'express';
import Club from '../models/Club.js';

const router = Router();

// GET /api/clubs – active clubs, used by the admin event form.
router.get('/', async (req, res) => {
  const clubs = await Club.find({ isActive: true }).sort({ name: 1 });
  return res.json({
    clubs: clubs.map((club) => ({
      id: club._id,
      name: club.name,
      description: club.description,
      memberCount: club.memberCount,
      founded: club.founded,
    })),
  });
});

export default router;
