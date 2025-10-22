Blockly.Blocks['lcd_595_init'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Kết nối LCD qua 74HC595");
    this.appendDummyInput()
        .appendField("Data")
        .appendField(new Blockly.FieldNumber(8, 0, 13), "DATA")
        .appendField("Clock")
        .appendField(new Blockly.FieldNumber(12, 0, 13), "CLOCK")
        .appendField("Latch")
        .appendField(new Blockly.FieldNumber(10, 0, 13), "LATCH");
    this.setColour(230);
    this.setTooltip("Khai báo LCD sử dụng IC 74HC595");
    this.setHelpUrl("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  }
};
Blockly.Blocks['lcd_595_print'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("LCD hiển thị")
        .appendField(new Blockly.FieldDropdown([["dòng 1", "0"], ["dòng 2", "1"]]), "ROW");
    this.appendValueInput("TEXT")
        .setCheck("String")
        .appendField("nội dung");
    this.setColour(160);
    this.setTooltip("Hiển thị nội dung lên LCD");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
  }
};

Blockly.Blocks['eeprom_put'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Ghi EEPROM từ biến")
        .appendField(new Blockly.FieldVariable("item"), "VAR")
        .appendField("vào địa chỉ")
         .appendField(new Blockly.FieldNumber(0, 0, 1023), "ADDRESS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("Ghi giá trị của biến (int, float...) vào EEPROM tại địa chỉ chỉ định");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['eeprom_get'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("Đọc EEPROM từ biến")
        .appendField(new Blockly.FieldVariable("item"), "VAR")
        .appendField("ở địa chỉ")
        .appendField(new Blockly.FieldNumber(0, 0, 1023), "ADDRESS");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(200);
    this.setTooltip("Đọc EEPROM vào biến từ địa chỉ cụ thể");
    this.setHelpUrl("");
  }
};

/// giao tiep may tinh
Blockly.Blocks['serial_on_get_print_all'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Gửi data to pc when input 'get'");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(230);
    this.setTooltip("Tự động xử lý lệnh 'get' từ Serial và in trạng thái biến và các chân");
  }
};

Blockly.Blocks['serial_receive_set_pin'] = {
  
  init: function () {
     console.log("serial_receive_set_pin được gọi");
    this.appendDummyInput()
        .appendField("Điều khiển từ PC set_pinX-on/off");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(195);
    this.setTooltip("Lệnh: set_pinX-on hoặc set_pinX-off sẽ điều khiển digitalWrite(X, HIGH/LOW)");
  }
};




// khai bao 
Blockly.Blocks['declare_input_mutator'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("📥 Khai báo INPUT Pins");
    this.appendStatementInput("PINS")
        .setCheck("input_pin_row")
        .appendField("Các chân:");

    this.setColour(210);
    this.setTooltip("Khai báo danh sách chân INPUT và tên mô tả.");
    this.setHelpUrl("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);

    this.setMutator(new Blockly.Mutator(['declare_input_pin_row']));
    this.pinConfigs = [];
  },

  mutationToDom: function () {
    const container = document.createElement('mutation');
    container.setAttribute('inputs', this.pinConfigs.length);
    this.pinConfigs.forEach(cfg => {
      const pin = document.createElement('pin');
      pin.setAttribute('number', cfg.pin);
      pin.setAttribute('label', cfg.label);
      container.appendChild(pin);
    });
    return container;
  },

  domToMutation: function (xmlElement) {
    this.pinConfigs = [];
    const children = xmlElement.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.nodeName.toLowerCase() === 'pin') {
        this.pinConfigs.push({
          pin: child.getAttribute('number'),
          label: child.getAttribute('label')
        });
      }
    }
  },

  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('declare_input_mutator_container');
    containerBlock.initSvg();
    let connection = containerBlock.getInput('STACK').connection;
    this.pinConfigs.forEach(cfg => {
      const rowBlock = workspace.newBlock('declare_input_pin_row');
      rowBlock.initSvg();
      rowBlock.setFieldValue(cfg.pin, 'PIN');
      rowBlock.setFieldValue(cfg.label, 'LABEL');
      connection.connect(rowBlock.previousConnection);
      connection = rowBlock.nextConnection;
    });
    return containerBlock;
  },

  compose: function (containerBlock) {
    let itemBlock = containerBlock.getInputTargetBlock('STACK');
    const configs = [];
    while (itemBlock) {
      const pin = itemBlock.getFieldValue('PIN');
      const label = itemBlock.getFieldValue('LABEL');
      configs.push({ pin, label });
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
    this.pinConfigs = configs;
  },

  updateShape_: function () {

  }
};

Blockly.Blocks['declare_input_mutator_container'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("➕ Dòng chân input");
    this.appendStatementInput("STACK")
        .setCheck("input_pin_row");
    this.setColour(210);
    this.setTooltip("Thêm các chân input");
    this.contextMenu = false;
  }
};

Blockly.Blocks['declare_input_pin_row'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Chân")
        .appendField(new Blockly.FieldDropdown([
          ["A15", "A15"], ["A14", "A14"], ["A13", "A13"], ["A12", "A12"], ["A11", "A11"],
          ["A10", "A10"], ["A9", "A9"], ["A8", "A8"], ["A7", "A7"], ["A6", "A6"],
          ["A5", "A5"], ["A4", "A4"],["A3", "A3"],
          ["4", "4"], ["5", "5"], ["2", "2"], ["3", "3"],
          ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["47", "47"], ["48", "48"], ["49", "49"]
        ]), "PIN")
        .appendField("tên")
        .appendField(new Blockly.FieldTextInput("Tên mô tả"), "LABEL");
    this.setPreviousStatement(true, "input_pin_row");
    this.setNextStatement(true, "input_pin_row");
    this.setColour(180);
    this.setTooltip("Khai báo 1 chân và mô tả tên.");
  }
};


Blockly.Blocks['declare_output_mutator'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("📤 Khai báo OUTPUT Pins");
    this.appendStatementInput("PINS")
        .setCheck("output_pin_row")
        .appendField("Các chân:");
    this.setColour(150);
    this.setTooltip("Khai báo danh sách chân OUTPUT và tên mô tả.");
    this.setHelpUrl("");
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setMutator(new Blockly.Mutator(['declare_output_pin_row']));
    this.pinConfigs = [];
  },
  mutationToDom: function () {
    const container = document.createElement('mutation');
    container.setAttribute('outputs', this.pinConfigs.length);
    this.pinConfigs.forEach(cfg => {
      const pin = document.createElement('pin');
      pin.setAttribute('number', cfg.pin);
      pin.setAttribute('label', cfg.label);
      container.appendChild(pin);
    });
    return container;
  },
  domToMutation: function (xmlElement) {
    this.pinConfigs = [];
    const children = xmlElement.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (child.nodeName.toLowerCase() === 'pin') {
        this.pinConfigs.push({
          pin: child.getAttribute('number'),
          label: child.getAttribute('label')
        });
      }
    }
  },
  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('declare_output_mutator_container');
    containerBlock.initSvg();
    let connection = containerBlock.getInput('STACK').connection;
    this.pinConfigs.forEach(cfg => {
      const rowBlock = workspace.newBlock('declare_output_pin_row');
      rowBlock.initSvg();
      rowBlock.setFieldValue(cfg.pin, 'PIN');
      rowBlock.setFieldValue(cfg.label, 'LABEL');
      connection.connect(rowBlock.previousConnection);
      connection = rowBlock.nextConnection;
    });
    return containerBlock;
  },
  compose: function (containerBlock) {
    let itemBlock = containerBlock.getInputTargetBlock('STACK');
    const configs = [];
    while (itemBlock) {
      const pin = itemBlock.getFieldValue('PIN');
      const label = itemBlock.getFieldValue('LABEL');
      configs.push({ pin, label });
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
    this.pinConfigs = configs;
  },
  updateShape_: function () {}
};

Blockly.Blocks['declare_output_mutator_container'] = {
  init: function () {
    this.appendDummyInput().appendField("➕ Dòng chân output");
    this.appendStatementInput("STACK").setCheck("output_pin_row");
    this.setColour(60);
    this.setTooltip("Thêm các chân output");
    this.contextMenu = false;
  }
};

Blockly.Blocks['declare_output_pin_row'] = {
  init: function () {
    this.appendDummyInput()
         .appendField(new Blockly.FieldDropdown([
          ["24", "24"], ["25", "25"], ["26", "26"], ["27", "27"], ["28", "28"],
          ["29", "29"], ["30", "30"], ["31", "31"], ["32", "32"], ["33", "33"],
          ["34", "34"], ["35", "35"],["36", "36"],["39", "39"],
          ["23", "23"], ["22", "22"], ["43", "43"], ["42", "42"]
          
        ]), "PIN")
        .appendField("tên")
        .appendField(new Blockly.FieldTextInput("Tên mô tả"), "LABEL");
    this.setPreviousStatement(true, "output_pin_row");
    this.setNextStatement(true, "output_pin_row");
    this.setColour(60);
    this.setTooltip("Khai báo 1 chân output và mô tả tên.");
  }
};


// ===== BLOCK: KHAI BÁO NHIỀU BIẾN =====
Blockly.Blocks['declare_multiple_variables'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("Kiểu dữ liệu")
        .appendField(new Blockly.FieldDropdown([
          ["int", "int"],
          ["unsigned", "unsigned"],
          ["float", "float"],
          ["char", "char"],
          ["bool", "bool"]
        ]), "TYPE");

    this.appendValueInput("VAR0")
        .setCheck("Variable")
        .appendField("Biến:");

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(290);
    this.setTooltip("Khai báo biến cùng kiểu dữ liệu.");
    this.setMutator(new Blockly.Mutator(['declare_variable_input']));
    this.variableCount_ = 1;
  },

  mutationToDom: function () {
    const container = document.createElement('mutation');
    container.setAttribute('count', this.variableCount_);
    return container;
  },

  domToMutation: function (xmlElement) {
    this.variableCount_ = parseInt(xmlElement.getAttribute('count'), 10);
    for (let i = 1; i < this.variableCount_; i++) {
      const input = this.appendValueInput('VAR' + i)
        .setCheck("Variable")
        .appendField("Biến:");
    }
  },

  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('declare_variable_container');
    containerBlock.initSvg();
    let connection = containerBlock.getInput('STACK').connection;
    for (let i = 1; i < this.variableCount_; i++) {
      const itemBlock = workspace.newBlock('declare_variable_input');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },

  compose: function (containerBlock) {
    // Remove all inputs except VAR0
    for (let i = this.variableCount_ - 1; i > 0; i--) {
      this.removeInput('VAR' + i);
    }

    this.variableCount_ = 1;
    let itemBlock = containerBlock.getInputTargetBlock('STACK');
    while (itemBlock) {
      const input = this.appendValueInput('VAR' + this.variableCount_)
        .setCheck("Variable")
        .appendField("Biến:");
      this.variableCount_++;
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
  }
};
Blockly.Blocks['declare_variable_container'] = {
  init: function () {
    this.appendDummyInput().appendField("Danh sách biến");
    this.appendStatementInput("STACK").setCheck("declare_variable_input");
    this.setColour(290);
    this.setTooltip("Kéo thêm biến vào đây");
    this.contextMenu = false;
  }
};

Blockly.Blocks['declare_variable_input'] = {
  init: function () {
    this.appendDummyInput().appendField("Biến");
    this.setPreviousStatement(true, "declare_variable_input");
    this.setNextStatement(true, "declare_variable_input");
    this.setColour(270);
    this.setTooltip("Thêm một biến mới.");
    this.contextMenu = false;
  }
};




Blockly.Blocks['arduino_setup_with_defaults'] = {
  init: function () {
    this.appendDummyInput().appendField("🛠 Khai báo IN/Out/Biến");
    this.appendStatementInput("SETUP_BODY").setCheck(null);
    this.setColour(230);
    this.setTooltip("Setup có sẵn khai báo input/output/biến.");
    this.setHelpUrl("");
  },

  // Khi mới kéo ra: auto thêm các block con mặc định
  onchange: function (event) {
  if (this.workspace && !this.data) {
    this.data = 'initialized';

    const workspace = this.workspace;

    // 1. Khai báo biến unsigned item

    const time_delay =workspace.newBlock('declare_and_loop_delay_time');
    time_delay.initSvg();
    time_delay.render();
   
    const declareUnsigned = workspace.newBlock('declare_multiple_variables');
    declareUnsigned.setFieldValue('unsigned', 'TYPE');
    declareUnsigned.initSvg();
    declareUnsigned.render();

    const varItem = workspace.newBlock('variables_get');
    varItem.setFieldValue('item', 'VAR');
    varItem.initSvg();
    varItem.render();
    declareUnsigned.getInput('VAR0').connection.connect(varItem.outputConnection);


const setupInput = workspace.newBlock('declare_input_mutator');
setupInput.initSvg(); setupInput.render();

const setupOutput = workspace.newBlock('declare_output_mutator');
setupOutput.initSvg(); setupOutput.render();

const serialget = workspace.newBlock('serial_on_get_print_all');
serialget.initSvg(); serialget.render();

const serial_receive = workspace.newBlock('serial_receive_set_pin');
serial_receive.initSvg(); serial_receive.render();

// Nối các block lại
time_delay.nextConnection.connect(declareUnsigned.previousConnection);
declareUnsigned.nextConnection.connect(setupInput.previousConnection);
setupInput.nextConnection.connect(setupOutput.previousConnection);
setupOutput.nextConnection.connect(serial_receive.previousConnection);
serial_receive.nextConnection.connect(serialget.previousConnection);

// Gắn toàn bộ chuỗi vào SETUP_BODY
const input = this.getInput('SETUP_BODY');
if (input && input.connection) {
  input.connection.connect(time_delay.previousConnection);
}

}}};
