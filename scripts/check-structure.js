// Kiểm tra những quy tắc trong CLAUDE.md mà ESLint không soi được. Chạy bằng `yarn structure`.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const errors = [];

// Thư viện không được import trong code JS nhưng phần native hoặc thư viện khác cần tới
const NATIVE_ONLY = {
  'react-native-pager-view': 'material-top-tabs cần',
  'react-native-screens': 'React Navigation cần',
  'react-native-worklets': 'Reanimated cần',
};

// Liệt kê mọi file trong một thư mục
const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });

// Đường dẫn ngắn để in ra cho dễ đọc
const short = file => path.relative(ROOT, file);

const allFiles = walk(SRC);
const codeFiles = allFiles.filter(file => /\.tsx?$/.test(file));
const entryFile = path.join(ROOT, 'index.js');

// Đọc file thành cây cú pháp
const parse = file =>
  ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);

// Tìm file thật mà một câu import trỏ tới, trả null nếu là thư viện
const resolveImport = (from, name) => {
  if (!name.startsWith('.') && !name.startsWith('@/')) {
    return null;
  }
  const base = name.startsWith('@/')
    ? path.join(SRC, name.slice(2))
    : path.resolve(path.dirname(from), name);
  return ['', '.ts', '.tsx', '/index.ts']
    .map(suffix => base + suffix)
    .find(file => fs.existsSync(file) && fs.statSync(file).isFile());
};

// Lấy mọi tên được import, export lại hoặc require trong một file
const readImports = file => {
  const names = [];
  const visit = node => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) {
      const typeOnly = ts.isImportDeclaration(node)
        ? Boolean(node.importClause?.isTypeOnly)
        : node.isTypeOnly;
      names.push({ name: node.moduleSpecifier.text, typeOnly });
    }
    if (
      ts.isCallExpression(node) &&
      node.expression.getText() === 'require' &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      names.push({ name: node.arguments[0].text, typeOnly: false });
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(file));
  return names;
};

const imports = new Map([entryFile, ...codeFiles].map(file => [file, readImports(file)]));

// Component và hook dùng chung có thể chưa màn nào dùng, nhưng phải có trong bảng của CLAUDE.md
const guide = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
const isSharedBuildingBlock = file =>
  /src\/(components\/(ui|form|layout)|shared\/hooks)\//.test(file) &&
  guide.includes(`\`${path.basename(file).replace(/\.tsx?$/, '')}\``);

// 1. File không ai dùng
const checkUnusedFiles = () => {
  const used = new Set();
  const visit = file => {
    if (used.has(file)) {
      return;
    }
    used.add(file);
    (imports.get(file) ?? []).forEach(({ name }) => {
      const target = resolveImport(file, name);
      if (target) {
        visit(target);
      }
    });
  };
  visit(entryFile);
  codeFiles.filter(isSharedBuildingBlock).forEach(visit);

  // Ảnh có bản @2x, @3x thì chỉ cần bản gốc được dùng. Thư mục bootsplash do phần native dùng.
  allFiles
    .filter(file => !used.has(file) && !file.includes('/assets/bootsplash/'))
    .filter(file => !used.has(file.replace(/@[\d,.]+x(?=\.)/, '')))
    .forEach(file => errors.push(`${short(file)}: không ai dùng`));
};

// 2. Component trong components/ui phải nằm trong bảng, trừ file nội bộ
const checkGuideTable = () => {
  const internal = ['index', 'Field'];
  codeFiles
    .filter(file => /src\/(components|shared\/hooks)\//.test(file))
    .filter(file => !internal.includes(path.basename(file).replace(/\.tsx?$/, '')))
    .filter(file => !isSharedBuildingBlock(file))
    .forEach(file => errors.push(`${short(file)}: chưa ghi vào bảng trong CLAUDE.md`));
};

// 3. Import vòng tròn. Chỉ import kiểu thì không tính vì lúc chạy không còn.
const checkCycles = () => {
  const done = new Set();
  const visit = (file, trail) => {
    if (trail.includes(file)) {
      const loop = [...trail.slice(trail.indexOf(file)), file].map(short).join(' → ');
      errors.push(`Import vòng tròn: ${loop}`);
      return;
    }
    if (done.has(file)) {
      return;
    }
    (imports.get(file) ?? [])
      .filter(({ typeOnly }) => !typeOnly)
      .map(({ name }) => resolveImport(file, name))
      .filter(Boolean)
      .forEach(target => visit(target, [...trail, file]));
    done.add(file);
  };
  visit(entryFile, []);
};

// 4. Thư viện khai báo trong package.json mà không dùng
const checkDependencies = () => {
  const used = [...imports.values()].flat().map(({ name }) => name);
  const { dependencies } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  Object.keys(dependencies)
    .filter(name => !NATIVE_ONLY[name])
    .filter(name => !used.some(item => item === name || item.startsWith(`${name}/`)))
    .forEach(name => errors.push(`package.json: thư viện ${name} không được dùng`));
};

// 5. Tên file: component PascalCase, hook và file thường xem CLAUDE.md
const checkFileNames = () => {
  codeFiles.forEach(file => {
    const name = path.basename(file).replace(/\.tsx?$/, '');
    const ok = file.endsWith('.tsx')
      ? /^[A-Z][A-Za-z]+$/.test(name)
      : /^use[A-Z][A-Za-z]+$/.test(name) || /^[a-z]+(-[a-z]+)*$/.test(name);
    if (!ok) {
      errors.push(`${short(file)}: tên file sai quy tắc`);
    }
  });

  // index.ts chỉ có ở mỗi feature và ở components/ui
  codeFiles
    .filter(file => path.basename(file) === 'index.ts')
    .filter(file => !/src\/(features\/[^/]+|components\/ui)\/index\.ts$/.test(file))
    .forEach(file => errors.push(`${short(file)}: không đặt index.ts ở đây`));
};

// 6. Hàm nào cũng phải có comment ngay phía trên, viết bằng tiếng Việt có dấu
const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const checkComments = () => {
  codeFiles.forEach(file => {
    const source = parse(file);
    const text = source.getFullText();

    // Xem ngay trên một dòng code có comment tiếng Việt không
    const hasComment = node =>
      (ts.getLeadingCommentRanges(text, node.getFullStart()) ?? []).some(({ pos, end }) =>
        VIETNAMESE.test(text.slice(pos, end)),
      );
    const isFunction = node => node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node));
    const report = (node, name) => {
      if (!hasComment(node)) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart());
        errors.push(`${short(file)}:${line + 1}: hàm ${name} thiếu comment tiếng Việt`);
      }
    };

    const visit = node => {
      // const abc = () => {...}, kể cả khi bọc trong một hàm khác như persist(...)
      if (ts.isVariableStatement(node)) {
        node.declarationList.declarations
          .filter(({ initializer }) => isFunction(initializer))
          .forEach(({ name }) => report(node, name.getText()));
      }
      if (ts.isMethodDeclaration(node) || ts.isConstructorDeclaration(node)) {
        report(node, node.name?.getText() ?? 'constructor');
      }
      if (ts.isPropertyDeclaration(node) && isFunction(node.initializer)) {
        report(node, node.name.getText());
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  });
};

checkUnusedFiles();
checkGuideTable();
checkCycles();
checkDependencies();
checkFileNames();
checkComments();

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} lỗi cấu trúc. Xem quy tắc trong CLAUDE.md.`);
  process.exit(1);
}
console.log(`Cấu trúc đạt: ${codeFiles.length} file, 0 lỗi.`);
