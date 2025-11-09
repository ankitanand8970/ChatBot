const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authenticate = require('../middleware/authenticate');
const { validateMessage } = require('../middleware/validators');

/**
 * @route   POST /api/chat/message
 * @desc    Send a message and get AI response
 * @access  Public (with rate limiting)
 */
router.post('/message', validateMessage, chatController.sendMessage);

/**
 * @route   GET /api/chat/history/:sessionId
 * @desc    Get conversation history
 * @access  Public
 */
router.get('/history/:sessionId', chatController.getHistory);

/**
 * @route   POST /api/chat/feedback
 * @desc    Submit feedback on a message
 * @access  Public
 */
router.post('/feedback', chatController.submitFeedback);

/**
 * @route   POST /api/chat/session
 * @desc    Create a new chat session
 * @access  Public
 */
router.post('/session', chatController.createSession);

/**
 * @route   DELETE /api/chat/session/:sessionId
 * @desc    End/close a chat session
 * @access  Public
 */
router.delete('/session/:sessionId', chatController.closeSession);

/**
 * @route   POST /api/chat/stream
 * @desc    Stream chat responses (SSE)
 * @access  Public
 */
router.post('/stream', chatController.streamMessage);

module.exports = router;
