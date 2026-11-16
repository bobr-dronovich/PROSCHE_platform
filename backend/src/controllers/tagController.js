// Контроллер справочника тегов
import * as tagService from '../services/tagService.js';

export const getTags = async (req, res, next) => {
  try {
    const tags = await tagService.getAllTags();
    res.status(200).json({
      success: true,
      data: tags,
    });
  } catch (error) {
    next(error);
  }
};

export const createTag = async (req, res, next) => {
  try {
    const { name, category, icon } = req.body;
    const tag = await tagService.createTag({ name, category, icon });
    res.status(201).json({
      success: true,
      message: 'Тег создан',
      data: tag,
    });
  } catch (error) {
    next(error);
  }
};
