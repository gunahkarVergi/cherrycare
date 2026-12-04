# Course 5 Assignment Submission — CherryCare
**Student:** Mustafa Oğuz Lülecioğlu  
**Repository:** https://github.com/gunahkarVergi/cherrycare  

---

## Verify (5/10)

1. **Static Code Analysis (1/1):**
   - **Configuration:** https://github.com/gunahkarVergi/cherrycare/blob/main/eslint.config.js (and `frontend/eslint.config.js`)
   - **Install & Run:** Run `npm install` at the repository root, then execute `npm run lint` (or `npm run lint:backend` / `npm run lint:frontend`).

2. **Pre-commit Hooks (1/1):**
   - **Configuration:** https://github.com/gunahkarVergi/cherrycare/blob/main/.husky/pre-commit and `lint-staged` in https://github.com/gunahkarVergi/cherrycare/blob/main/package.json
   - **Commit:** https://github.com/gunahkarVergi/cherrycare/commit/301d14f07cfa654fdb033761e029dcf5983ae433
   - **Setup:** Automatically installed via `npm install` (`"prepare": "husky"`), or manually via `npx husky init`.

3. **Multi-level Logging (1/1):**
   - **Logger Configuration:** https://github.com/gunahkarVergi/cherrycare/blob/main/backend/src/utils/logger.js (`debug`, `info`, `warn`, `error` levels via Winston)
   - **Commit:** https://github.com/gunahkarVergi/cherrycare/commit/09699e04ce73e5922b0a29d8b3a33d3a60eec34d

4. **Unit Tests (1/1):**
   - **Test Files:** https://github.com/gunahkarVergi/cherrycare/tree/main/backend/tests (`jwt.test.js`, `authMiddleware.test.js`)
   - **Commit:** https://github.com/gunahkarVergi/cherrycare/commit/585112492a620c35bf5edb6b55b7bc9f94034c2b
   - **Run:** `npm test`

5. **IDE Debugging Video (1/1):**
   - **Video File:** Included in this archive (`debugging-demo.mp4` / see attached video file).
   - **What changed since Session 2:** Unlike my Session 2 video which only used basic line breakpoints, here I use a conditional breakpoint (`service_name === "Dental Implant"`), inspect the Express middleware call stack, evaluate a watch expression (`payment_plan.toUpperCase()`), and mutate a variable value at runtime.

---

## Document and Release (5/10)

6. **License (1/1):**
   - **File (MIT):** https://github.com/gunahkarVergi/cherrycare/blob/main/LICENSE

7. **Canonical README (1/1):**
   - **File:** https://github.com/gunahkarVergi/cherrycare/blob/main/README.md

8. **Code Documentation & Reference Docs Generation (1/1):**
   - **Config & Source JSDoc:** https://github.com/gunahkarVergi/cherrycare/blob/main/jsdoc.json (and JSDoc comments in `backend/src/utils/jwt.js`, `backend/src/utils/logger.js`, `backend/src/middlewares/authMiddleware.js`)
   - **Commit:** https://github.com/gunahkarVergi/cherrycare/commit/f5ad0a5613bbf13f2d29140275b8526fa9353208
   - **How to Generate:** Run `npm run docs` from the repository root (outputs HTML documentation to `docs/reference/`).

9. **Tutorial (1/1):**
   - **File:** https://github.com/gunahkarVergi/cherrycare/blob/main/docs/tutorials/tutorial.md

10. **Manual Release (1/1):**
    - **GitHub Release (`v1.1.0`):** https://github.com/gunahkarVergi/cherrycare/releases/tag/v1.1.0
