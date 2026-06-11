"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractProfileFromResume = extractProfileFromResume;
exports.generateCareerRecommendations = generateCareerRecommendations;
exports.generatePersonalizedMessage = generatePersonalizedMessage;
var generative_ai_1 = require("@google/generative-ai");
var genAI = new generative_ai_1.GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
function extractProfileFromResume(resumeText) {
    return __awaiter(this, void 0, void 0, function () {
        var model, prompt_1, result, responseText, jsonMatch, error_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
                    prompt_1 = "Analyze this resume and extract the following information in JSON format:\n{\n  \"name\": \"Full name\",\n  \"email\": \"Email address if found\",\n  \"currentRole\": \"Current or most recent job title\",\n  \"experience\": \"Years of experience (number)\",\n  \"skills\": [\"skill1\", \"skill2\", ...],\n  \"education\": \"Educational background\",\n  \"achievements\": [\"achievement1\", \"achievement2\", ...]\n}\n\nResume:\n".concat(resumeText, "\n\nReturn ONLY valid JSON, no markdown formatting.");
                    return [4 /*yield*/, model.generateContent(prompt_1)];
                case 1:
                    result = _a.sent();
                    responseText = result.response.text();
                    jsonMatch = responseText.match(/\{[\s\S]*\}/);
                    if (!jsonMatch)
                        throw new Error('Could not parse profile data');
                    return [2 /*return*/, JSON.parse(jsonMatch[0])];
                case 2:
                    error_1 = _a.sent();
                    console.error('Error extracting profile:', error_1);
                    throw error_1;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function generateCareerRecommendations(profileData, careerGoals, constraints) {
    return __awaiter(this, void 0, void 0, function () {
        var model, prompt_2, result, responseText, jsonMatch, recommendations, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
                    prompt_2 = "Based on this professional profile, suggest exactly 3 diverse and realistic career paths that align with their goals and constraints.\n\nProfessional Profile:\n- Current Role: ".concat(profileData.currentRole, "\n- Experience: ").concat(profileData.experience, " years\n- Skills: ").concat(profileData.skills.join(', '), "\n- Education: ").concat(profileData.education, "\n- Career Goals: ").concat(careerGoals, "\n- Constraints: ").concat(constraints.join(', '), "\n\nFor each path, provide a JSON object with:\n{\n  \"title\": \"Job title or career path\",\n  \"description\": \"2-3 sentence description\",\n  \"rationale\": \"Why this fits their profile\",\n  \"nextSteps\": [\"step1\", \"step2\", \"step3\"],\n  \"skillsToDevelop\": [\"skill1\", \"skill2\"],\n  \"timeline\": \"Expected timeline (e.g., '6-12 months')\",\n  \"salaryRange\": \"Expected salary range\",\n  \"growthPotential\": \"Long-term growth potential\",\n  \"matchScore\": 85 (1-100 score)\n}\n\nReturn a JSON array with exactly 3 path objects. Return ONLY valid JSON, no markdown.");
                    return [4 /*yield*/, model.generateContent(prompt_2)];
                case 1:
                    result = _a.sent();
                    responseText = result.response.text();
                    jsonMatch = responseText.match(/\[[\s\S]*\]/);
                    if (!jsonMatch)
                        throw new Error('Could not parse recommendations');
                    recommendations = JSON.parse(jsonMatch[0]);
                    return [2 /*return*/, recommendations.map(function (rec, idx) { return (__assign({ id: "rec-".concat(Date.now(), "-").concat(idx) }, rec)); })];
                case 2:
                    error_2 = _a.sent();
                    console.error('Error generating recommendations:', error_2);
                    throw error_2;
                case 3: return [2 /*return*/];
            }
        });
    });
}
function generatePersonalizedMessage(profileData) {
    return __awaiter(this, void 0, void 0, function () {
        var model, prompt_3, result, error_3;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
                    prompt_3 = "Based on this professional profile, write a personalized, engaging opening message that identifies a real tension or opportunity in their career:\n\nName: ".concat(profileData.name, "\nCurrent Role: ").concat(profileData.currentRole, "\nExperience: ").concat(profileData.experience, " years\nSkills: ").concat(profileData.skills.join(', '), "\nEducation: ").concat(profileData.education, "\n\nWrite a 2-3 sentence message that:\n1. Names something specific about their background\n2. Identifies a tension (e.g., \"You've spent 5 years in sales but your passion is product\")\n3. Or identifies an opportunity (e.g., \"Your analytics skills + management experience is rare\")\n\nBe conversational and insightful.");
                    return [4 /*yield*/, model.generateContent(prompt_3)];
                case 1:
                    result = _a.sent();
                    return [2 /*return*/, result.response.text()];
                case 2:
                    error_3 = _a.sent();
                    console.error('Error generating message:', error_3);
                    return [2 /*return*/, 'Welcome! Let explore your next career move.'];
                case 3: return [2 /*return*/];
            }
        });
    });
}
