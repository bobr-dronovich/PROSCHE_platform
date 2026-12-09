// Контроллер каталога и профилей дизайнеров
import * as designerService from '../services/designerService.js';

export const getDesigners = async (req, res, next) => {
  try {
    const { tagIds, minRating, maxBudget, limit, page } = req.query;
    const result = await designerService.getDesigners({
      tagIds,
      minRating,
      maxBudget,
      limit: Number(limit) || 20,
      page: Number(page) || 1,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDesignerById = async (req, res, next) => {
  try {
    const designer = await designerService.getDesignerById(req.params.id);
    res.status(200).json({
      success: true,
      data: designer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    let profileData = req.body;
    if (req.body.profile) {
      try {
        profileData = JSON.parse(req.body.profile);
      } catch {
        const error = new Error('Не удалось прочитать данные профиля');
        error.status = 400;
        throw error;
      }
    }
    if (req.files?.avatar?.[0]) {
      profileData = { ...profileData, avatarUrl: `/uploads/${req.files.avatar[0].filename}` };
    }
    if (req.files?.banner?.[0]) {
      profileData = { ...profileData, bannerUrl: `/uploads/${req.files.banner[0].filename}` };
    }
    const updated = await designerService.updateDesignerProfile(req.user.id, profileData);
    res.status(200).json({
      success: true,
      message: 'Профиль успешно сохранён',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
