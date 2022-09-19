/**
 * 表示一条证书校验的规则
 */
class ElectronSSLPinningRule {
    constructor(domain, fingerprint) {
        this.domain = domain;
        this.fingerprint = fingerprint;
    }
}

/**
 * 使用给定的校验规则创建一个请求处理器
 * @param electronSSLPinningRuleArray
 */
function createElectronSslPing(electronSSLPinningRuleArray) {

    

    // 参数校验

    // 证书校验
    return function (request, callback) {
        const fingerprints: Array<string> = [];
        for (let cert = request.certificate; cert && cert !== cert.issuerCert; cert = cert.issuerCert) {
            fingerprints.push(cert.fingerprint);
        }

        if (rules.some((rule) => rule(request.hostname, fingerprints))) {
            callback(-3)
        } else {
            callback(-2);
        }
    };
}

