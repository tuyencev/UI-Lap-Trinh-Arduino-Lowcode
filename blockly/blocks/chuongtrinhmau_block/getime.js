Blockly.Blocks['get_delay_at_index'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("delay[")
        .appendField(new Blockly.FieldNumber(0, 0, 99), "INDEX")
        .appendField(new Blockly.FieldDropdown([
          [">", ">"],
          ["<", "<"],
          [">=", ">="],
          ["<=", "<="],
          ["==", "=="],
          ["!=", "!="]
        ]), "OP")
        .appendField(new Blockly.FieldNumber(1000, 0), "VALUE")
        .appendField("ms");

    this.setOutput(true, "Boolean");
    this.setColour(230);
    this.setTooltip("So sánh thời gian đã đếm với giá trị nhập (ms)");
    this.setHelpUrl("");
  }
};
Blockly.Blocks['set_delay_index'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("set delay[")
        .appendField(new Blockly.FieldNumber(0, 0, 99), "INDEX")
        .appendField("] =")
        .appendField(new Blockly.FieldNumber(0, 0, 255), "VALUE");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(200);
    this.setTooltip("Set delay[i] = x");
  }
};

Blockly.Arduino['set_delay_index'] = function (block) {
  const index = block.getFieldValue('INDEX');
  const value = block.getFieldValue('VALUE');
  return `delay_t[${index}] = ${value};\n`;
};


Blockly.Blocks['logic_multi_condition'] = {
  init: function () {
    this.appendValueInput("COND1")
        .setCheck("Boolean");
    this.appendDummyInput("OP1")
        .appendField(new Blockly.FieldDropdown([["và", "AND"], ["hoặc", "OR"]]), "LOGIC_OP1");
    this.appendValueInput("COND2")
        .setCheck("Boolean");
    this.setInputsInline(true);
    this.setOutput(true, "Boolean");
    this.setColour(210);
    this.setMutator(new Blockly.Mutator(['logic_multi_condition_item']));
    this.conditionCount_ = 2;
    this.setTooltip("Kết hợp nhiều điều kiện logic");
    this.setHelpUrl("");
  },

  mutationToDom: function () {
    const container = document.createElement('mutation');
    container.setAttribute('condition_count', this.conditionCount_);
    return container;
  },

  domToMutation: function (xmlElement) {
    this.conditionCount_ = parseInt(xmlElement.getAttribute('condition_count'), 10);
    this.updateShape_();
  },

  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('logic_multi_condition_container');
    containerBlock.initSvg();
    let connection = containerBlock.getInput('STACK').connection;
    for (let i = 2; i < this.conditionCount_; i++) {
      const itemBlock = workspace.newBlock('logic_multi_condition_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },

  compose: function (containerBlock) {
    let itemBlock = containerBlock.getInputTargetBlock('STACK');

    const connections = [];
    const ops = [];

    // Lưu lại các kết nối cũ
    for (let i = 1; i <= this.conditionCount_; i++) {
      const input = this.getInput(`COND${i}`);
      if (input && input.connection && input.connection.targetConnection) {
        connections.push(input.connection.targetConnection);
      } else {
        connections.push(null);
      }

      if (i < this.conditionCount_) {
        const field = this.getField(`LOGIC_OP${i}`);
        ops.push(field ? field.getValue() : "AND");
      }
    }

    // Đếm lại điều kiện mới từ container
    let newCount = 2;
    while (itemBlock) {
      newCount++;
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
    this.conditionCount_ = newCount;

    this.updateShape_();

    // Gán lại các connection và field
    for (let i = 0; i < this.conditionCount_; i++) {
      const input = this.getInput(`COND${i + 1}`);
      if (input && connections[i]) {
        input.connection.connect(connections[i]);
      }
      if (i < this.conditionCount_ - 1 && ops[i]) {
        const field = this.getField(`LOGIC_OP${i + 1}`);
        if (field) {
          field.setValue(ops[i]);
        }
      }
    }
  },
updateShape_: function () {
  // Xoá input dư thừa
  let i = 2;
  while (this.getInput(`COND${i}`) || this.getInput(`OP${i - 1}`)) {
    if (this.getInput(`OP${i - 1}`)) this.removeInput(`OP${i - 1}`);
    if (this.getInput(`COND${i}`)) this.removeInput(`COND${i}`);
    i++;
  }

  // Tạo lại các điều kiện và toán tử
  for (let i = 1; i < this.conditionCount_; i++) {
    // Nếu chưa có OP{i}, tạo ra
    if (!this.getInput(`OP${i - 1}`)) {
      this.appendDummyInput(`OP${i - 1}`)
          .appendField(new Blockly.FieldDropdown([["và", "AND"], ["hoặc", "OR"]]), `LOGIC_OP${i}`);
    }

    // Nếu chưa có COND{i + 1}, tạo ra
    if (!this.getInput(`COND${i + 1}`)) {
      this.appendValueInput(`COND${i + 1}`)
          .setCheck("Boolean");
    }
  }
}

};

Blockly.Blocks['logic_multi_condition_container'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("thêm điều kiện");
    this.appendStatementInput('STACK');
    this.setColour(210);
    this.setTooltip("Thêm điều kiện");
    this.contextMenu = false;
  }
};

Blockly.Blocks['logic_multi_condition_item'] = {
  init: function () {
    this.appendDummyInput()
        .appendField("điều kiện");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(210);
    this.setTooltip("Một điều kiện trong khối logic");
    this.contextMenu = false;
  }
};


Blockly.Blocks['motor_controller'] = {
  init: function () {
    this.setColour(230);
    this.appendDummyInput('TITLE')
        .appendField("Xe dừng nhiều vị trí (tối đa 10)");

    // Cấu hình chân motor
   this.appendDummyInput('MOTOR_CONFIG')
        .appendField("Chân FWD")
        .appendField(new Blockly.FieldDropdown(pinList), "MOTOR_FWD")
        .appendField("Chân REV")
        .appendField(new Blockly.FieldDropdown(pinList), "MOTOR_REV")
        .appendField("Chân BRK")
        .appendField(new Blockly.FieldDropdown(pinList), "MOTOR_BREAK");

    this.appendDummyInput('LOGIC')
        .appendField("Chạy tiến là")
        .appendField(new Blockly.FieldDropdown([
          ["HIGH-LOW-LOW", "HIGH_LOW_LOW"],
          ["LOW-HIGH-LOW", "LOW_HIGH_LOW"]
        ]), "FORWARD_LOGIC");
    this.setMutator(new Blockly.Mutator([
      'motor_controller_position',
      'motor_controller_motorpin'
    ]));

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setTooltip("Xe nhiều vị trí dừng tối đa là 10 vị trí.");

    this.positionCount_ = 0;
    this.extraMotorPinCount_ = 0;
  },

  // === Mutation handling ===
  mutationToDom: function () {
    const container = document.createElement('mutation');
    container.setAttribute('positions', this.positionCount_);
    container.setAttribute('extra_motor_pins', this.extraMotorPinCount_);
    return container;
  },

  domToMutation: function (xmlElement) {
    this.positionCount_ = parseInt(xmlElement.getAttribute('positions'), 10);
    this.extraMotorPinCount_ = parseInt(xmlElement.getAttribute('extra_motor_pins'), 10);
    this.updateShape_();
  },

  decompose: function (workspace) {
    const containerBlock = workspace.newBlock('motor_controller_mutator');
    containerBlock.initSvg();
    const connection = containerBlock.getInput('STACK').connection;

    // Add position blocks
    let last = connection;
    for (let i = 0; i < this.positionCount_; i++) {
      const block = workspace.newBlock('motor_controller_position');
      block.initSvg();
      last.connect(block.previousConnection);
      last = block.nextConnection;
    }

    // Add extra motor pins
    for (let i = 0; i < this.extraMotorPinCount_; i++) {
      const block = workspace.newBlock('motor_controller_motorpin');
      block.initSvg();
      last.connect(block.previousConnection);
      last = block.nextConnection;
    }

    return containerBlock;
  },

  compose: function (containerBlock) {
    let itemBlock = containerBlock.getInputTargetBlock('STACK');
    let positions = 0;
    let motors = 0;
    while (itemBlock) {
      if (itemBlock.type === 'motor_controller_position') positions++;
      else if (itemBlock.type === 'motor_controller_motorpin') motors++;
      itemBlock = itemBlock.nextConnection && itemBlock.nextConnection.targetBlock();
    }
    this.positionCount_ = positions;
    this.extraMotorPinCount_ = motors;
    this.updateShape_();
  },

  updateShape_: function () {
    // Xóa các input vị trí và motor thêm
    for (let i = 1; this.getInput(`POS${i}`); i++) {
      this.removeInput(`POS${i}`);
    }
    for (let i = 1; this.getInput(`MOTOREX${i}`); i++) {
      this.removeInput(`MOTOREX${i}`);
    }

    // Thêm lại các vị trí
    for (let i = 1; i <= this.positionCount_; i++) {
      this.appendDummyInput(`POS${i}`)
          .appendField(`Vị trí ${i}`)
          .appendField("Start")
          .appendField(new Blockly.FieldDropdown(pinList), `START_VT${i}`)
          .appendField("Stop")
          .appendField(new Blockly.FieldDropdown(pinList), `STOP_VT${i}`);
    }

    // Thêm chân motor mở rộng
    for (let i = 1; i <= this.extraMotorPinCount_; i++) {
      this.appendDummyInput(`MOTOREX${i}`)
          .appendField(`Chân motor phụ ${i}`)
          .appendField(new Blockly.FieldDropdown(pinList), `MOTOR_EXTRA${i}`);
    }
  }
};


// Container (mutator)
Blockly.Blocks['motor_controller_mutator'] = {
  init: function () {
    this.setColour(230);
    this.appendDummyInput()
        .appendField("Các vị trí dừng");
    this.appendStatementInput('STACK');
    this.setTooltip("Thêm vị trí dừng cho động cơ.");
    this.contextMenu = false;
  }
};

// Item block (mỗi vị trí)
Blockly.Blocks['motor_controller_position'] = {
  init: function () {
    this.setColour(230);
    this.appendDummyInput()
        .appendField("Vị trí");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.contextMenu = false;
  }
};
const pinList = [];
for (let i = 2; i <= 53; i++) {
  pinList.push([i.toString(), i.toString()]);
}