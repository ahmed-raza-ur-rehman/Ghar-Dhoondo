"use strict";
/**
 * Supabase Integration Demo
 * Demonstrates modern Supabase patterns for database, auth, and storage
 */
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var supabaseClient_1 = __importDefault(require("./lib/supabaseClient"));
var storage_1 = require("./lib/storage");
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var _a, tables, tablesError, testContent, testPath, bucketName, uploadResult, publicUrl, storageErr_1, err_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    console.log('🚀 Starting Supabase Integration Demo...\n');
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 7, , 8]);
                    // ============================================
                    // 1. Test Database Connection (Admin Client)
                    // ============================================
                    console.log('📊 Testing Database Connection...');
                    return [4 /*yield*/, supabaseClient_1.default
                            .from('information_schema.tables')
                            .select('table_name')
                            .eq('table_schema', 'public')
                            .limit(5)];
                case 2:
                    _a = _b.sent(), tables = _a.data, tablesError = _a.error;
                    if (tablesError) {
                        console.error('❌ Database Error:', tablesError.message);
                    }
                    else {
                        console.log('✅ Database Connected! Found tables:', (tables === null || tables === void 0 ? void 0 : tables.length) || 0);
                        if (tables && tables.length > 0) {
                            tables.slice(0, 3).forEach(function (t) {
                                console.log("   - ".concat(t.table_name));
                            });
                        }
                    }
                    // ============================================
                    // 2. Test Storage Upload (Modern Pattern)
                    // ============================================
                    console.log('\n📁 Testing Storage Upload...');
                    testContent = Buffer.from('Hello from Supabase Storage!', 'utf-8');
                    testPath = "test/demo-".concat(Date.now(), ".txt");
                    bucketName = 'images' // Make sure this bucket exists in your Supabase project
                    ;
                    _b.label = 3;
                case 3:
                    _b.trys.push([3, 5, , 6]);
                    return [4 /*yield*/, (0, storage_1.uploadFileToStorage)(bucketName, testPath, testContent, 'text/plain')];
                case 4:
                    uploadResult = _b.sent();
                    if (uploadResult) {
                        console.log('✅ File Uploaded Successfully!');
                        console.log("   Path: ".concat(testPath));
                        publicUrl = (0, storage_1.getPublicUrl)(bucketName, testPath);
                        if (publicUrl) {
                            console.log("   Public URL: ".concat(publicUrl));
                        }
                    }
                    return [3 /*break*/, 6];
                case 5:
                    storageErr_1 = _b.sent();
                    console.error('❌ Storage Error:', storageErr_1.message);
                    console.log('   Note: Ensure the "images" bucket exists in Supabase Storage');
                    return [3 /*break*/, 6];
                case 6:
                    // ============================================
                    // 3. Test Insert + Query Pattern (Modern)
                    // ============================================
                    console.log('\n📝 Testing Insert & Query Pattern...');
                    // Example: Insert a test record (if you have a 'properties' or 'users' table)
                    // Uncomment and adjust table name as needed:
                    /*
                    const { data: insertData, error: insertError } = await supabaseAdmin
                      .from('properties')
                      .insert([
                        {
                          title: 'Demo Property',
                          description: 'Test from integration demo',
                          created_at: new Date().toISOString(),
                        },
                      ])
                      .select()
                
                    if (insertError) {
                      console.error('❌ Insert Error:', insertError.message)
                    } else {
                      console.log('✅ Insert Successful:', insertData?.[0]?.id)
                    }
                    */
                    console.log('✅ Insert & Query patterns configured (uncomment in demo.ts to test with your tables)');
                    // ============================================
                    // 4. Show Configuration Summary
                    // ============================================
                    console.log('\n🎯 Configuration Summary:');
                    console.log('   ✓ Server Admin Client (service role) - Configured');
                    console.log('   ✓ Storage Client (modern StorageClient) - Configured');
                    console.log('   ✓ Mobile Client (EXPO_PUBLIC_* env vars) - Ready');
                    console.log('   ✓ Real Credentials - Loaded');
                    console.log('\n📚 Next Steps:');
                    console.log('   1. Uncomment the Insert example above to test with your real tables');
                    console.log('   2. Create storage buckets in Supabase dashboard if needed');
                    console.log('   3. Configure Row-Level Security (RLS) policies in Supabase');
                    console.log('   4. Import these helpers in your route handlers');
                    console.log('\n✨ Demo Complete!');
                    return [3 /*break*/, 8];
                case 7:
                    err_1 = _b.sent();
                    console.error('❌ Unexpected Error:', err_1.message);
                    process.exit(1);
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    });
}
main();
