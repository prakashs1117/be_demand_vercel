import Joi from 'joi';

export const createDraftSchema = Joi.object().unknown(true);

export const saveStepSchema = Joi.object().unknown(true);

export const submitSchema = Joi.object().unknown(true);

export const changeStatusSchema = Joi.object({
  status: Joi.string()
    .valid('Under Review', 'Approved', 'Rejected', 'Awaiting Input')
    .required()
    .messages({ 'any.only': 'status must be one of: Under Review, Approved, Rejected, Awaiting Input' }),
});

export const addMessageSchema = Joi.object({
  text: Joi.string().min(1).required().messages({ 'string.empty': 'Message text cannot be empty' }),
});
