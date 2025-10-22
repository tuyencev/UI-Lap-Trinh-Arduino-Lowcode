Blockly.Arduino['call_car_auto_function'] = function(block) {
  const s1 = block.getFieldValue('START1');
  const st1 = block.getFieldValue('STOP1');
  const s2 = block.getFieldValue('START2');
  const st2 = block.getFieldValue('STOP2');
  const thuan = block.getFieldValue('THUAN');
  const nguoc = block.getFieldValue('NGUOC');

  const funcName = `xe_tu_dong_${s1}_${st1}_${s2}_${st2}_${thuan}_${nguoc}`;

  // Khai báo hàm riêng biệt
  Blockly.Arduino.definitions_['car_function_' + funcName] = `
void ${funcName}() {
  static bool isReturning = true;

  if (isReturning) {
    digitalWrite(${thuan}, LOW);
    digitalWrite(${nguoc}, HIGH);
    if (digitalRead(${st1}) == LOW) {
      digitalWrite(${thuan}, LOW);
      digitalWrite(${nguoc}, LOW);
      isReturning = false;
    }
  } else {
    if (digitalRead(${s1}) == LOW) {
      digitalWrite(${nguoc}, LOW);
      digitalWrite(${thuan}, HIGH);
      if (digitalRead(${st2}) == LOW) {
        digitalWrite(${thuan}, LOW);
        digitalWrite(${nguoc}, LOW);
      }
    }

    if (digitalRead(${s2}) == LOW) {
      digitalWrite(${thuan}, LOW);
      digitalWrite(${nguoc}, HIGH);
      if (digitalRead(${st1}) == LOW) {
        digitalWrite(${thuan}, LOW);
        digitalWrite(${nguoc}, LOW);
      }
    }
  }
}
`;

  // Setup các chân
  Blockly.Arduino.setups_['setup_car_io_' + funcName] = `
pinMode(${s1}, INPUT_PULLUP);
pinMode(${st1}, INPUT_PULLUP);
pinMode(${s2}, INPUT_PULLUP);
pinMode(${st2}, INPUT_PULLUP);
pinMode(${thuan}, OUTPUT);
pinMode(${nguoc}, OUTPUT);
`;

  // Gọi hàm riêng
  return `${funcName}();\n`;
};
Blockly.Arduino['logic_multi_condition'] = function(block) {
  let code = '';
  const conditionCount = block.conditionCount_ || 2;

  for (let i = 1; i <= conditionCount; i++) {
    const condCode = Blockly.Arduino.valueToCode(block, `COND${i}`, Blockly.Arduino.ORDER_LOGICAL_AND) || 'false';
    code += condCode;
    if (i < conditionCount) {
      const op = block.getFieldValue(`LOGIC_OP${i}`) === 'AND' ? '&&' : '||';
      code += ` ${op} `;
    }
  }
  return [code, Blockly.Arduino.ORDER_LOGICAL_OR];
};
