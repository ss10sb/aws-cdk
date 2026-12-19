import {App, Stack} from "aws-cdk-lib";
import {VpcHelper} from "../../src/utils/vpc-helper";
import path from "path";
import {FunctionType} from "../../src/lambda/lambda-definitions";
import {Template} from "aws-cdk-lib/assertions";
import {TemplateHelper} from "../../src/utils/testing/template-helper";
import {CoreFunction} from "../../src/lambda/core-function";
import {Runtime} from "aws-cdk-lib/aws-lambda";
import {resetStaticProps} from "../../src/utils/reset-static-props";
import {S3Files} from "../../src/s3/s3-files";

describe('core function create', () => {

    beforeEach(() => {
        resetStaticProps();
    });

    it('should create the default function', () => {
        const app = new App();
        const stackProps = {env: {region: 'us-east-1', account: '12344'}};
        const stack = new Stack(app, 'stack', stackProps);
        const vpc = VpcHelper.getVpcById(stack, 'vpc123');
        const coreFun = new CoreFunction(stack, 'function', {vpc: vpc, secretKeys: [], environment: {}});
        coreFun.create({
            appPath: path.join(__dirname, '..', '__codebase__'),
            type: FunctionType.WEB,
        });
        const template = Template.fromStack(stack);
        const templateHelper = new TemplateHelper(template);
        // templateHelper.inspect();
        const expected = getExpected('core-function-defaults');
        templateHelper.template.templateMatches(expected);
    });

    it('should create a nodejs function', () => {
        const app = new App();
        const stackProps = {env: {region: 'us-east-1', account: '12344'}};
        const stack = new Stack(app, 'stack', stackProps);
        const vpc = VpcHelper.getVpcById(stack, 'vpc123');
        const coreFun = new CoreFunction(stack, 'function', {vpc: vpc, secretKeys: [], environment: {}});
        coreFun.create({
            appPath: path.join(__dirname, '..', '__codebase__'),
            type: FunctionType.WEB,
            lambdaRuntime: Runtime.NODEJS_LATEST,
            lambdaHandler: 'lambda/index.js'
        });
        const template = Template.fromStack(stack);
        const templateHelper = new TemplateHelper(template);
        // templateHelper.inspect();
        const expected = getExpected('core-function-defaults.nodejs');
        templateHelper.template.templateMatches(expected);
    });

    it('should create a function with an s3 files mount', () => {
        const app = new App();
        const stackProps = {env: {region: 'us-east-1', account: '12344'}};
        const stack = new Stack(app, 'stack', stackProps);
        const vpc = VpcHelper.getVpcById(stack, 'vpc123');
        const s3 = new S3Files(stack, 'stack');
        const filesBucket = s3.create({vpc});
        const coreFun = new CoreFunction(stack, 'function', {vpc: vpc, secretKeys: [], environment: {}, s3Files: filesBucket});
        coreFun.create({
            appPath: path.join(__dirname, '..', '__codebase__'),
            type: FunctionType.WEB,
            nfsMount: {
                mountPath: '/mnt/files'
            }
        });
        const template = Template.fromStack(stack);
        const templateHelper = new TemplateHelper(template);
        templateHelper.inspect();
        const expected = getExpected('core-function-defaults.s3Files');
        // templateHelper.template.templateMatches(expected);
    });

    it('should set ephemeral storage', () => {
        const app = new App();
        const stackProps = {env: {region: 'us-east-1', account: '12344'}};
        const stack = new Stack(app, 'stack', stackProps);
        const vpc = VpcHelper.getVpcById(stack, 'vpc123');
        const coreFun = new CoreFunction(stack, 'function', {vpc: vpc, secretKeys: [], environment: {}});
        coreFun.create({
            appPath: path.join(__dirname, '..', '__codebase__'),
            type: FunctionType.WEB,
            ephemeralStorageSize: 2,
        });
        const template = Template.fromStack(stack);
        const templateHelper = new TemplateHelper(template);
        templateHelper.inspect();
        // const expected = getExpected('core-function-defaults.ephemeralStorage');
        // templateHelper.template.templateMatches(expected);
    });

    function getExpected(name: string) {
        return require('../__templates__/' + name + '.js');
    }
});