// Контроллер каталога и профилей дизайнеров
import * as designerService from '../services/designerService.js';

export const getDesigners = async (req, res, next) => {
  try {
    const { search, tagIds, minRating, maxBudget, limit, page } = req.query;
    const result = await designerService.getDesigners({
      search,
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
    const updated = await designerService.updateDesignerProfile(req.user.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Профиль успешно сохранён',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
